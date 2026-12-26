# ClassWayX

[简体中文](./README.md) · English

ClassWayX is a self-hosted classroom points system. Manage students and groups, record when and why points were awarded or deducted, and track totals by student, group, or date range.

- **Data sharing** — Anyone with a link can view the shared data. Turning off sharing permanently revokes the link.
- **MCP server** — Give AI clients read-only or read-write access to classroom data through `/api/mcp` using API keys.
- **AI memory** — Let AI remember your conventions and preferences across MCP clients.
- **Feishu notifications** — Configure multiple bot webhooks per class and send a message to all of them with one API request.

## Local development

### First run

Install Docker and Docker Compose 2.24.4 or later.
We also recommend installing Node.js 24 and npm 11 on the host.

Run the following commands from the repository root.

```sh
cp -n .env.example .env
cp -n docker-compose.override.yml.example docker-compose.override.yml
```

In the root `.env`, replace the four sample passwords and set `AUTH_API_KEY`, `BETTER_AUTH_SECRET`, and `LARK_BOT_API_KEY_ENCRYPTION_KEY`.
Run `openssl rand -hex 32` separately for each value.

Then validate the configuration and start the services.

```sh
docker compose config -q # Validate the configuration
docker compose up --build -d # Start the services in the background
```

Compose starts PostgreSQL, initializes the databases, and applies existing migrations. Open the main app and sign up or sign in to access the dashboard.

| Service                | Local URL                               | Purpose                                       |
|------------------------|-----------------------------------------|-----------------------------------------------|
| [app](./app)           | [localhost:3000](http://localhost:3000) | Points, sharing, and MCP                      |
| [lark-bot](./lark-bot) | [localhost:3001](http://localhost:3001) | Feishu bots and notifications                 |
| [auth](./auth)         | [localhost:3002](http://localhost:3002) | Registration, sign-in, and session validation |

### Everyday development

From the repository root, run `docker compose up -d` to start services in the background and `docker compose stop` to stop them.

To enable type hints in your IDE, set up the project on your host as well.
For the main app (`app/`), run these commands from the repository root.

```sh
cd app
npm ci
npx prisma generate
```

| Change                         | Run from the repository root                                                                         |
|--------------------------------|------------------------------------------------------------------------------------------------------|
| Edited `.env` or port mappings | `docker compose up -d`                                                                               |
| Dependencies changed           | `docker compose up -d --build --renew-anon-volumes`                                                  |
| Pulled new migrations          | `docker compose up -d`. If the models changed, update the affected Prisma Client as described below. |

### Changing database models

For the main app, start the development environment, edit [app/prisma/schema.prisma](./app/prisma/schema.prisma), and run the following commands in `app/` on the host.

```sh
npx prisma migrate dev # Run migrations
npx prisma generate # Generate Prisma Client
```

The container's Prisma Client may now be out of date.
If the service is running, return to the repository root and update it.

```sh
docker compose exec app npx prisma generate
```

For other services, substitute the corresponding directory and service name.
Model changes alone rarely require an image rebuild.

By default, the Prisma CLI on the host reads the root `.env` and connects through `127.0.0.1:5432`.

### Checking your changes

Run `npm run lint` and `npm test` in each affected service directory.

The main app skips MCP database integration tests by default. To run them, set `MCP_TEST_DATABASE_URL` to the URL of a disposable test database with the main app's migrations applied.

### Troubleshooting

| Symptom                                               | What to check                                                                                                                                                                        |
|-------------------------------------------------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| An initialization or migration container exited       | Run `docker compose ps -a`. These jobs exit with code 0 on success. For failures, run `docker compose logs db-init app-db-migration`, substituting the affected migration service.   |
| Your editor or container cannot find a new field      | Regenerate the client where the error occurs. If a running service still uses the old client, restart it with `docker compose restart app`, substituting the service name as needed. |
| Database authentication fails after a password change | Initialization leaves existing role passwords unchanged. Restore the previous settings or change the role password in PostgreSQL first, then update `.env`.                          |

## Environment variables

Use the root [`.env.example`](./.env.example) as a reference. Compose builds connection strings from the settings below. Migrations use the administrator account, and each running service uses its own restricted account.

| Purpose                  | Username        | Password                 | Database           |
|--------------------------|-----------------|--------------------------|--------------------|
| PostgreSQL administrator | `DB_USER`       | `DB_PASSWORD`            | `DB_NAME`          |
| Main app                 | `APP_USER`      | `APP_USER_PASSWORD`      | `APP_DB_NAME`      |
| Authentication           | `AUTH_USER`     | `AUTH_USER_PASSWORD`     | `AUTH_DB_NAME`     |
| Feishu bots              | `LARK_BOT_USER` | `LARK_BOT_USER_PASSWORD` | `LARK_BOT_DB_NAME` |

Use only ASCII letters, digits, and `-._~` in these values. Give each account a unique password.

| Variable                                                   | Purpose                                                                                                                    |
|------------------------------------------------------------|----------------------------------------------------------------------------------------------------------------------------|
| `AUTH_API_KEY`                                             | Shared key used by services to validate sessions with auth                                                                 |
| `BETTER_AUTH_SECRET`                                       | Secret used by the Better Auth framework                                                                                   |
| `LARK_BOT_API_KEY_ENCRYPTION_KEY`                          | A 64-character hexadecimal key for encrypting class API keys. Keep it across deployments so existing keys remain readable. |
| `APP_PUBLIC_URL`, `LARK_BOT_PUBLIC_URL`, `AUTH_PUBLIC_URL` | Public service URLs, including the scheme and no trailing slash. Update these when changing ports.                         |
| `AUTH_COOKIE_DOMAIN`                                       | Optional parent domain such as `example.com` for sharing sessions across subdomains. Cookies default to the current host.  |

The seven `*_IMAGE` variables at the end of the example select production images. Leave them unset for local development.

## Technology stack

All three services use TypeScript, Next.js 16, and React 19. The UI uses Tailwind CSS 4 and shadcn/ui. Better Auth handles authentication. Each service uses Prisma 7 to access its own database on a shared PostgreSQL 17 instance. Tests run with Vitest.

## Deployment

On pushes to `main`, [GitHub Actions](./.github/workflows/deploy.yml) runs checks, builds application and migration images, and pushes them along with the PostgreSQL image to Alibaba Cloud ACR. The server receives deployment files over SSH and uses the [production Compose file](./docker-compose.yml) to pull images, initialize databases, apply migrations, and start services.

The server stores service settings in `.env` and release image digests in `release.env`. The main app, Feishu bot service, and authentication service use host ports `6700`, `6701`, and `6702`, respectively.

## License

[Apache License 2.0](./LICENSE)
