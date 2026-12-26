# ClassWayX

简体中文 · [English](./README.en.md)

ClassWayX 是一个可自部署的班级积分管理系统。你可以管理学生和小组，记录每次加减分的时间和原因，再按学生、小组和时间范围统计积分。

- **数据分享**：持有链接的人可以只读查看数据。关闭分享后，原链接永久失效。
- **MCP 服务**：为 AI 客户端提供只读或读写密钥，通过 `/api/mcp` 查询或管理积分数据。
- **AI 记忆**：让 AI 记住你的业务约定和操作偏好，并在不同 MCP 客户端之间共享。
- **飞书推送**：为班级配置多个机器人 Webhook，通过一次 API 请求向该班级的所有机器人发送消息。

## 本地开发

### 首次启动

准备好 Docker 和 Docker Compose 2.24.4 或更高版本；
同时，也建议在宿主机上安装 Node.js 24 和 npm 11。

在仓库根目录执行下列命令：

```sh
cp -n .env.example .env
cp -n docker-compose.override.yml.example docker-compose.override.yml
```

编辑根目录的 `.env`，替换四个示例密码，填入 `AUTH_API_KEY`、`BETTER_AUTH_SECRET` 和 `LARK_BOT_API_KEY_ENCRYPTION_KEY`。
每个值都可以单独运行一次 `openssl rand -hex 32` 生成。

然后，执行下列命令：

```sh
docker compose config -q # 校验配置文件
docker compose up --build -d # 启动 Docker 服务
```

Compose 会启动 PostgreSQL、初始化数据库并应用已有迁移。打开主应用，注册或登录后进入控制台。

| 服务                     | 本地地址                                    | 用途           |
|------------------------|-----------------------------------------|--------------|
| [app](./app)           | [localhost:3000](http://localhost:3000) | 积分管理、分享和 MCP |
| [lark-bot](./lark-bot) | [localhost:3001](http://localhost:3001) | 飞书机器人管理和推送   |
| [auth](./auth)         | [localhost:3002](http://localhost:3002) | 注册、登录和会话验证   |

### 日常开发

在根目录用 `docker compose up -d` 后台启动，结束时用 `docker compose stop`。

要激活 IDE 的类型提示等功能，也需要在宿主机配置环境。
以主应用（`app/`）为例，可以在根目录执行下列命令。

```sh
cd app
npm ci
npx prisma generate
```

| 改动              | 在仓库根目录执行                                            |
|-----------------|-----------------------------------------------------|
| 修改 `.env` 或端口映射 | `docker compose up -d`                              |
| 依赖有变化           | `docker compose up -d --build --renew-anon-volumes` |
| 拉到新的数据库迁移       | `docker compose up -d`，若模型有变化，再按下节更新对应服务的 Client    |

### 修改数据库模型

以主应用为例。先启动开发环境，修改 [app/prisma/schema.prisma](./app/prisma/schema.prisma)，然后在宿主机的 `app/` 下执行：

```sh
npx prisma migrate dev # 运行迁移
npx prisma generate # 生成 Client
```

此时容器自己的 Client 可能过时。
如果服务正在运行，回到仓库根目录更新它：

```sh
docker compose exec app npx prisma generate
```

修改其他服务时，替换目录和服务名即可。
修改模型通常无需重建镜像。

宿主机上的 Prisma CLI 默认读取根目录 `.env`，通过 `127.0.0.1:5432` 连接数据库。

### 检查改动

可以在改动的子项目目录运行 `npm run lint` 和 `npm test`。

主应用的 MCP 数据库集成测试默认跳过。要运行这组测试，请将 `MCP_TEST_DATABASE_URL` 指向已应用主应用迁移的临时测试库。

### 常见问题

| 现象             | 先检查什么                                                                                                          |
|----------------|----------------------------------------------------------------------------------------------------------------|
| 初始化或迁移容器已退出    | 用 `docker compose ps -a` 看退出码。这些任务成功后会以 0 退出。失败时用 `docker compose logs db-init app-db-migration` 查看原因，按需替换服务名。 |
| 新字段在编辑器或容器中不存在 | 在报错的一侧重新生成 Client。若运行中的服务仍使用旧版本，再用 `docker compose restart app` 重启对应服务。                                        |
| 改了数据库密码后认证失败   | 初始化脚本不会修改已有角色的密码。恢复原配置，或先在 PostgreSQL 中修改对应角色的密码，再同步 `.env`。                                                   |

## 环境变量

以根目录的 [`.env.example`](./.env.example) 为准。Compose 根据以下配置拼接连接字符串，迁移使用管理员账号，各服务运行时使用各自的受限账号。

| 用途             | 账号              | 密码                       | 数据库                |
|----------------|-----------------|--------------------------|--------------------|
| PostgreSQL 管理员 | `DB_USER`       | `DB_PASSWORD`            | `DB_NAME`          |
| 主应用            | `APP_USER`      | `APP_USER_PASSWORD`      | `APP_DB_NAME`      |
| 认证             | `AUTH_USER`     | `AUTH_USER_PASSWORD`     | `AUTH_DB_NAME`     |
| 飞书机器人          | `LARK_BOT_USER` | `LARK_BOT_USER_PASSWORD` | `LARK_BOT_DB_NAME` |

以上值只使用英文字母、数字和 `-._~`。各账号使用独立密码。

| 变量                                                       | 用途                                              |
|----------------------------------------------------------|-------------------------------------------------|
| `AUTH_API_KEY`                                           | 服务间（auth 服务）验证会话时使用的共享密钥                        |
| `BETTER_AUTH_SECRET`                                     | Better Auth 框架服务密钥                              |
| `LARK_BOT_API_KEY_ENCRYPTION_KEY`                        | 加密班级 API Key 的 64 位十六进制字符串。重新部署时保留原值，否则无法解密已有密钥 |
| `APP_PUBLIC_URL`、`LARK_BOT_PUBLIC_URL`、`AUTH_PUBLIC_URL` | 各服务的外部地址，含协议，末尾不加斜杠。改端口时同步更新。                   |
| `AUTH_COOKIE_DOMAIN`                                     | 可选。跨子域名共享登录状态时填写父域名，如 `example.com`，默认仅限当前主机    |

示例末尾的七个 `*_IMAGE` 变量指定生产镜像，本地开发可留空。

## 技术栈

三个服务均使用 TypeScript、Next.js 16 和 React 19。界面使用 Tailwind CSS 4 和 shadcn/ui，认证由 Better Auth 提供。各服务通过 Prisma 7 访问同一 PostgreSQL 17 实例中的独立数据库。测试使用 Vitest。

## 部署

推送到 `main` 后，[GitHub Actions](./.github/workflows/deploy.yml) 运行检查，构建应用和迁移镜像，并将它们与 PostgreSQL 镜像一起推送到阿里云 ACR。服务器通过 SSH 接收部署配置，使用 [生产 Compose 文件](./docker-compose.yml) 拉取镜像、初始化数据库、应用迁移并启动服务。

服务器的 `.env` 保存服务配置，`release.env` 记录本次发布的镜像摘要。主应用、飞书机器人和认证服务分别映射到宿主机的 `6700`、`6701` 和 `6702` 端口。

## 许可证

[Apache License 2.0](./LICENSE)
