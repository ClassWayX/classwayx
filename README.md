> 注意：本 README 还未来得及精心维护，并且被 AI 顺手修改了很多次，不能保证质量和信息的同步，将在后续的更新中修复。

# ClassWayX

欢迎来到 ClassWayX 代码仓库。

---

ClassWayX 是一个用来管理班级积分的系统，但是目前它的实际功能只有飞书消息推送。

# 核心功能

 - 添加班级，并配置班级 id 和多个飞书 webhook 机器人推送连接
 - 提供方便的 API，一键方便快捷地向一个班级的所有机器人推送消息

# 在开发模式下运行项目

## 前置条件 Prerequisites

- **Docker**: `29.x.x` 或更高
- **Docker Compose**: `2.24.4` 或更高（开发配置使用 `!override` 替换端口）
- **Node.js**: `24.x.x` 或更高
- **npm**: `11.x.x` 或更高

## 快速开始

### 1. 克隆仓库

```bash
git clone https://github.com/ClassWayX/classwayx.git
cd classwayx
```

### 2. 复制 Docker Compose Override 文件

```bash
cp docker-compose.override.yml.example docker-compose.override.yml
```

然后，如果有需要，可以自己修改开发环境下 `docker-compose.override.yml` 文件里的镜像名、容器名或端口映射设置等。

已有开发环境升级时，请同步示例文件中的 `build` 配置至本地 override，保留自己的端口和容器配置。

### 3. 配置环境变量

```bash
cp .env.example .env
```

在根目录 `.env` 中设置各服务的数据库凭据、`AUTH_API_KEY`、`BETTER_AUTH_SECRET` 和 `LARK_BOT_API_KEY_ENCRYPTION_KEY`。数据库账号、密码和数据库名须使用 URL 安全字符，推荐使用 `openssl rand -hex 32` 为每个账号生成独立密码。

Compose 根据数据库配置拼接连接字符串，并将管理员连接字符串注入迁移容器，将各服务的受限账号连接字符串和对应的应用配置注入运行容器。

已有环境升级时，将原子项目 `.env` 中的密钥和对外访问地址合并至根目录 `.env`。本地开发合并后删除子项目的旧 `.env`，避免 Next.js 自动读取挂载源码中的旧配置。请保留现有数据库名、账号和服务密钥。如果修改数据库密码，应先在现有 PostgreSQL 中修改对应角色的密码，再更新根目录 `.env`。

### 4. 运行开发环境应用

```bash
docker compose up
```

本地主应用使用 [localhost:3000](http://localhost:3000/)，飞书机器人使用 [localhost:3001](http://localhost:3001/)，认证服务使用 [localhost:3002](http://localhost:3002/)。主应用通过容器内网向 auth 查询会话。自定义开发端口时，请同步更新根目录 `.env` 中的 `APP_PUBLIC_URL`、`LARK_BOT_PUBLIC_URL` 和 `AUTH_PUBLIC_URL`。三个公开地址均填写带协议、末尾无斜杠的绝对 URL。Compose 由 `AUTH_PUBLIC_URL` 拼接 `/sign-in`，同时分发给主应用和飞书机器人。

### 5. 日常开发

```
# 停止应用
docker compose stop

# 在后台启动应用
docker compose up -d

# 重新构建并启动应用
docker compose up --build

# package-lock.json 更新后，重建并更新开发容器的依赖卷
docker compose up --build --renew-anon-volumes

# 销毁运行的容器
docker compose down
```

## 开发与生产配置

`docker-compose.yml` 定义生产服务的镜像、环境变量、依赖关系和数据卷等运行配置。生产镜像由 GitHub Actions 通过 Docker Buildx 构建，应用使用 `runner` 阶段，数据库迁移使用独立的 `migrator` 阶段。数据库初始化使用部署目录中的 `db_init.sql`。

本地 `docker compose up` 自动合并未纳入版本管理的 `docker-compose.override.yml`。override 定义六个应用及迁移镜像的构建上下文和阶段，应用使用 `dev` 阶段并挂载源码，迁移使用 `migrator` 阶段。三个服务的开发端口通过 `!override` 分别替换为 `3000`、`3001`、`3002`；PostgreSQL 仅在开发环境发布到 `127.0.0.1:5432`。Prisma 客户端在开发镜像构建时生成，开发 override 使用独立的匿名卷保存生成结果。修改 schema 后可执行 `docker compose exec lark-bot npx prisma generate` 重新生成。

生产命令始终显式指定 `-f docker-compose.yml`，仅加载基础文件。以下以已有的 `release.env` 为例：

```bash
# 检查生产配置
docker compose --env-file .env --env-file release.env -f docker-compose.yml config -q

# 拉取发布镜像
docker compose --env-file .env --env-file release.env -f docker-compose.yml pull

# 启动生产配置
docker compose --env-file .env --env-file release.env -f docker-compose.yml up -d --no-build
```

两种配置沿用现有 Compose 项目名和 `classwayx-pgdata` 数据卷。在同一项目目录切换配置时会复用数据库数据和相关容器，不应同时运行两套配置。

### 通过 ACR 自动部署

`.github/workflows/deploy.yml` 在推送到 `main` 后自动部署。先使用 Node.js 24 安装依赖、生成测试所需的 Prisma Client，再执行 `npm test -- --run`，主应用另行执行 lint、类型检查和会话测试。检查通过后才构建、推送镜像并部署。测试失败时会停止后续步骤。生产发布串行执行。

GitHub Actions 将应用和迁移镜像构建为 `linux/amd64`，并复制生产服务器所需的 PostgreSQL 官方 `linux/amd64` 镜像。镜像均推送到阿里云北京 ACR 个人版。

| 配置项 | 值 |
| --- | --- |
| Registry | 从 Secret `ACR_REGISTRY` 读取 |
| 命名空间 | 从 Secret `ACR_NAMESPACE` 读取 |
| 主应用镜像仓库 | `classwayx.app`、`classwayx.app-migration` |
| 飞书机器人镜像仓库 | `classwayx.lark-bot`、`classwayx.lark-bot-migration` |
| 认证服务镜像仓库 | `classwayx.auth`、`classwayx.auth-migration` |
| PostgreSQL 镜像仓库 | `classwayx.postgres` |

应用和迁移镜像以完整 commit SHA 作为标签。PostgreSQL 沿用基础 Compose 文件指定的官方版本标签，复制后校验源镜像与 ACR 镜像的 digest 一致。部署统一使用 digest 固定各镜像。

#### GitHub Actions 配置

在仓库的 **Settings → Secrets and variables → Actions → Secrets** 中配置：

| Secret | 内容 |
| --- | --- |
| `ACR_REGISTRY` | ACR 实例的公网域名，不带 `https://` 或仓库路径 |
| `ACR_NAMESPACE` | 镜像仓库所在的命名空间 |
| `ACR_USERNAME` | ACR 访问凭证页面提供的 Registry 登录名 |
| `ACR_PASSWORD` | ACR 中设置的 Registry 固定密码 |
| `SERVER_IP` | 生产服务器地址，沿用现有配置 |
| `SERVER_USER` | SSH 登录用户，沿用现有配置 |
| `SERVER_SSH_SECRET_KEY` | SSH 私钥，沿用现有配置 |

Registry 和命名空间从 GitHub Secrets 读取，仓库名在 workflow 中配置。Actions 和服务器均使用上述 ACR 凭据登录镜像仓库。如果命名空间关闭了自动创建仓库，首次发布前需在该命名空间创建尚不存在的镜像仓库，包括主应用的两个仓库。

#### 服务器目录和发布顺序

部署继续使用 `/home/<SERVER_USER>/classwayx` 目录，SSH 用户需能执行 Docker 并写入该目录。发布前参照根目录 `.env.example` 配置服务器上的根目录 `.env`，填写现有数据库凭据、服务密钥和生产对外访问地址。

Actions 只上传 `docker-compose.yml`、`db_init.sql` 和本次镜像地址文件 `release.env.next`。成功部署后的目录至少包含：

```text
docker-compose.yml
db_init.sql
.env
release.env
```

服务器使用根目录 `.env` 和 `release.env.next` 两份环境变量文件，并显式指定基础 Compose 文件。`postgres` 和 `db-init` 共用发布文件中的 `POSTGRES_IMAGE`。服务器从 ACR 拉取 PostgreSQL、应用和迁移镜像后，执行一次 `docker compose up -d --no-build`。Compose 根据已有的 `depends_on` 等待 PostgreSQL 健康、初始化和 Prisma 迁移成功，再启动应用。

主应用使用宿主机端口 6700。同域网关将 `/` 转给 app，将 `/sign-in`、`/sign-up`、`/api/auth/*` 和 auth 的 `/_next/*` 转给 auth（6702）。主应用生产静态资源使用 `/app-assets/_next/static/*`，沿用 app 的路由即可，Next.js 会处理该前缀。生产同域部署时，在根目录 `.env` 中将 `APP_PUBLIC_URL` 和 `AUTH_PUBLIC_URL` 设置为相同的对外绝对地址，例如 `https://classwayx.example.com`，`LARK_BOT_PUBLIC_URL` 使用飞书机器人的实际对外地址。

如需在不同子域名之间共享认证 Cookie，可在根目录 `.env` 中设置 `AUTH_COOKIE_DOMAIN=example.com`。该变量只填写域名，未设置或留空时使用 Better Auth 默认的 Host-only Cookie。

发布成功后，`release.env.next` 才会替换为 `release.env`，保存本次发布使用的镜像地址。发布后可查看服务状态。

```bash
docker compose --env-file .env --env-file release.env -f docker-compose.yml ps
```

两份 `--env-file` 都需要保留，`.env` 提供数据库和应用配置，`release.env` 提供镜像地址。部署目录和 Compose 项目名沿用原值，以继续使用已有 PostgreSQL 数据卷。

## 数据库更改和迁移

app 初始 schema 只配置 Prisma 和 PostgreSQL。迁移目录可为空，部署仍执行 `prisma migrate deploy`，以后随实际业务模型提交迁移。

### 1. 修改 schema.prisma

进入对应微服务的文件夹，修改其 `schema.prisma` 文件的内容。

### 2. 运行数据库迁移

确保数据库容器已启动（`docker compose up`）。
在终端进入对应微服务的文件夹，运行 `npx prisma migrate dev` 和 `npx prisma generate`。宿主机上的 Prisma CLI 从根目录 `.env` 读取管理员数据库凭据，通过开发 Compose 发布的 `127.0.0.1:5432` 连接数据库。

# 仓库组织架构

[数据库初始化脚本](db_init.sql)（`db_init.sql`）。

[应用](/app)（`/app`）。网页应用本体，使用 Next.js 构建。

[飞书机器人消息推送](/lark-bot)（`/lark-bot`）。处理飞书自定义机器人消息推送的微服务。

[用户验证](/auth)（`/auth`）。创建账户、登录账户等。
