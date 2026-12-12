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

export async function generateKey(userId: string, scope: McpScope) {
  const prefix = scope === "READ" ? "cwx_r_" : "cwx_rw_";
  const key = prefix + randomBytes(32).toString("base64url");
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

export function authenticateKey(authorization: string | null) {
  const key = /^Bearer (cwx_(?:r|rw)_[A-Za-z0-9_-]{43})$/i.exec(authorization ?? "")?.[1];
  if (!key) return null;
  return getPrisma().mcpApiKey.findUnique({
    where: { keyHash: digest(key) },
    select: { userId: true, scope: true },
  });
}
