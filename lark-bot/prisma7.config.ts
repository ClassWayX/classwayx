import { existsSync, readFileSync } from "node:fs";
import { parseEnv } from "node:util";
import { defineConfig } from "prisma/config";

function getDatabaseUrl() {
  if (process.env.DATABASE_URL !== undefined) return process.env.DATABASE_URL;

  const envFile = new URL("../.env", import.meta.url);
  if (!existsSync(envFile)) return undefined;

  // Prisma commands on the host use the published PostgreSQL port.
  const { DB_USER, DB_PASSWORD, LARK_BOT_DB_NAME } = parseEnv(readFileSync(envFile, "utf8"));
  if (!DB_USER || !DB_PASSWORD || !LARK_BOT_DB_NAME) return undefined;

  return `postgresql://${DB_USER}:${DB_PASSWORD}@127.0.0.1:5432/${LARK_BOT_DB_NAME}?schema=app`;
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: getDatabaseUrl(),
  },
});
