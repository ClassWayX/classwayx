import { randomUUID } from "node:crypto";
import type { Prisma } from "@/app/generated/prisma/client";
import { BusinessError } from "./members";

type Db = Prisma.TransactionClient;

export class MemoryVersionError extends BusinessError {
  constructor() {
    super("记忆版本无效或已过期。请调用 read_memory，结合最新约定重新理解请求后再试。当前操作尚未执行。");
  }
}

export async function readMemory(db: Db, userId: string) {
  const where = { userId };
  const select = {
    version: true,
    content: true,
  };
  const memory = await db.mcpMemory.findUnique({ where, select });
  if (memory) return memory;

  // 多个客户端首次读取时共享同一份空记忆。
  await db.mcpMemory.createMany({
    data: { userId },
    skipDuplicates: true,
  });
  return db.mcpMemory.findUniqueOrThrow({ where, select });
}

export async function requireMemoryVersion(db: Db, userId: string, version: string) {
  const memory = await db.mcpMemory.findUnique({
    where: { userId },
    select: { version: true },
  });
  if (memory?.version !== version) throw new MemoryVersionError();
}

type MemoryEdit = {
  version: string;
  oldText: string;
  newText: string;
};

export async function editMemory(db: Db, userId: string, { version, oldText, newText }: MemoryEdit) {
  const memory = await db.mcpMemory.findUnique({ where: { userId } });
  if (memory?.version !== version) throw new MemoryVersionError();

  const { content } = memory;
  if (!oldText && content) throw new BusinessError("仅在记忆为空时可传入空 oldText。");
  const start = content.indexOf(oldText);
  if (start < 0) throw new BusinessError("找不到 oldText，请调用 read_memory 核对原文、空格和换行。");
  if (content.lastIndexOf(oldText) !== start) throw new BusinessError("oldText 匹配多处，请补充上下文以唯一定位。");
  if (oldText === newText) return { version };

  const updated = content.slice(0, start) + newText + content.slice(start + oldText.length);
  if (Buffer.byteLength(updated) > 16 * 1024) throw new BusinessError("修改后记忆超过 16 KiB（UTF-8），请精简内容。");

  return db.mcpMemory.update({
    where: {
      userId,
      version,
    },
    data: {
      content: updated,
      version: randomUUID(),
    },
    select: { version: true },
  });
}
