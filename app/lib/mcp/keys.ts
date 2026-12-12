import { createHash, randomBytes } from "node:crypto";
import { Prisma, type McpScope } from "@/app/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";

function digest(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

const publicFields = { scope: true, createdAt: true } as const;

export function listKeys(userId: string) {
  return getPrisma().mcpApiKey.findMany({ where: { userId }, select: publicFields });
}

function newKey(scope: McpScope) {
  const prefix = scope === "READ" ? "cwx_r_" : "cwx_rw_";
  return prefix + randomBytes(32).toString("base64url");
}

export async function generateKey(userId: string, scope: McpScope) {
  const key = newKey(scope);
  try {
    const record = await getPrisma().mcpApiKey.create({
      data: { userId, scope, keyHash: digest(key) },
      select: publicFields,
    });
    return { key, record };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return null;
    }
    throw error;
  }
}

/**
 * @param userId 当前登录用户的 ID，用于限定待替换 Key 的归属。
 * @param scope 待替换 Key 的权限，取值为 READ（只读）或 READ_WRITE（读写）。
 * @param expectedCreatedAt 用户确认替换的旧 Key 的创建时间。若其他标签页已换发时间戳不同的新 Key，本次更新会跳过。
 */
export async function rotateKey(userId: string, scope: McpScope, expectedCreatedAt: Date) {
  const key = newKey(scope);
  const createdAt = new Date();
  const [record] = await getPrisma().mcpApiKey.updateManyAndReturn({
    where: { userId, scope, createdAt: expectedCreatedAt },
    data: { keyHash: digest(key), createdAt },
    select: publicFields,
  });
  return record ? { key, record } : null;
}

export function authenticateKey(authorization: string | null) {
  const key = /^Bearer (cwx_(?:r|rw)_[A-Za-z0-9_-]{43})$/i.exec(authorization ?? "")?.[1];
  if (!key) return null;
  return getPrisma().mcpApiKey.findUnique({
    where: { keyHash: digest(key) },
    select: { userId: true, scope: true },
  });
}
