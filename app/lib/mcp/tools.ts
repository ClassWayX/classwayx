import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { Prisma, type McpScope } from "@/app/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { BusinessError, changeMembers } from "./members";

const id = z.string().min(1);
const byId = z.object({ id });
const name = z.string().trim().min(1);
const named = z.object({ name });
const rename = byId.extend({ name });
const page = z.object({
  offset: z.int().nonnegative().max(2147483647).default(0),
  limit: z.int().min(1).max(100).default(50),
});
const search = page.extend({ query: z.string().optional() });
const studentIds = z.array(id).max(100).default([]);
const members = byId.extend({ operation: z.enum(["add", "remove"]), studentIds });
const value = z.int32();
const description = z.string();
const namedFields = { id: true, name: true, createdAt: true } as const;
const transactionFields = { id: true, studentId: true, value: true, description: true, createdAt: true } as const;
type Db = Prisma.TransactionClient;

function paging({ offset, limit }: z.output<typeof page>) {
  return { skip: offset, take: limit, orderBy: { id: "asc" as const } };
}

export function createServer(userId: string, scope: McpScope) {
  const server = new McpServer({ name: "classwayx", version: "1.0.0" });
  const active = { userId, deletedAt: null };
  const activeTransaction = { ...active, student: active };
  const find = (query?: string) => ({ ...active, name: { contains: query, mode: "insensitive" as const } });

  function tool<S extends z.ZodRawShape>(access: "read" | "write", toolName: string, summary: string,
    inputSchema: z.ZodObject<S>, run: (db: Db, input: z.output<z.ZodObject<S>>) => Promise<unknown>) {
    if (access === "write" && scope !== "READ_WRITE") return;
    server.registerTool(toolName, { description: summary, inputSchema, annotations: { readOnlyHint: access === "read" } },
      async (input) => {
        try {
          const db = getPrisma();
          const result = await db.$transaction(async tx => {
            if (access === "write") {
              // All business writes for one owner share this lock. READ COMMITTED sees the
              // previous writer's membership and deletion changes after acquiring it.
              await tx.$queryRaw`SELECT 1 FROM pg_advisory_xact_lock(hashtextextended(${userId}, 0))`;
            }
            return run(tx, input);
          }, { isolationLevel: access === "write" ? "ReadCommitted" : "RepeatableRead" });
          return { content: [{ type: "text", text: JSON.stringify(result) }] };
        } catch (error) {
          let message = "操作未完成，请稍后重试。";
          if (error instanceof BusinessError) message = error.message;
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            message = "找不到指定的有效记录。";
          }
          return { isError: true, content: [{ type: "text", text: message }] };
        }
      });
  }

  tool("read", "list_students", "分页搜索学生，重名时请用 ID 确认。", search,
    (db, args) => db.student.findMany({ where: find(args.query), select: namedFields, ...paging(args) }));
  tool("read", "get_student", "查看学生详情和有效积分合计。", byId, async (db, { id }) => {
    const student = await db.student.findFirstOrThrow({ where: { ...active, id }, select: namedFields });
    const score = await db.transaction.aggregate({ where: { ...active, studentId: id }, _sum: { value: true } });
    return { ...student, score: score._sum.value ?? 0 };
  });
  tool("write", "create_student", "创建学生。", named,
    (db, { name }) => db.student.create({ data: { userId, name }, select: namedFields }));
  tool("write", "rename_student", "按 ID 修改学生姓名。", rename,
    (db, { id, name }) => db.student.update({ where: { id, ...active }, data: { name }, select: namedFields }));
  tool("write", "delete_student", "软删除学生及其全部有效流水。", byId, async (db, { id }) => {
    const deletedAt = new Date();
    await db.student.update({ where: { id, ...active }, data: { deletedAt } });
    const rows = await db.transaction.updateMany({ where: { ...active, studentId: id }, data: { deletedAt } });
    return { id, deletedAt, deletedTransactions: rows.count };
  });

  const dates = z.iso.datetime({ offset: true });
  tool("read", "list_transactions", "分页查询有效流水，可按学生 ID 和时间筛选（含起点，不含终点）。",
    page.extend({ studentId: id.optional(), from: dates.optional(), until: dates.optional() }),
    (db, args) => db.transaction.findMany({ where: {
      ...activeTransaction, studentId: args.studentId, createdAt: { gte: args.from, lt: args.until },
    }, select: transactionFields, ...paging(args) }));
  tool("read", "get_transaction", "查看一笔有效积分流水。", byId,
    (db, { id }) => db.transaction.findFirstOrThrow({ where: { ...activeTransaction, id }, select: transactionFields }));
  tool("write", "create_transaction", "为指定学生记录整数积分和说明。", z.object({ studentId: id, value, description }),
    async (db, args) => {
      await db.student.findFirstOrThrow({ where: { ...active, id: args.studentId }, select: { id: true } });
      return db.transaction.create({ data: { userId, ...args }, select: transactionFields });
    });
  tool("write", "update_transaction", "修改已有流水的分值或说明。", byId.extend({
    value: value.optional(), description: description.optional(),
  }), async (db, { id, value, description }) => {
    if (value === undefined && description === undefined) throw new BusinessError("请选择要修改的字段。");
    return db.transaction.update({ where: { ...activeTransaction, id }, data: { value, description }, select: transactionFields });
  });
  tool("write", "delete_transaction", "软删除一笔积分流水。", byId, (db, { id }) =>
    db.transaction.update({ where: { ...activeTransaction, id }, data: { deletedAt: new Date() }, select: { id: true } }));

  const studentRefs = { where: active, select: { id: true, name: true }, orderBy: { id: "asc" as const } };
  tool("read", "list_groups", "分页搜索小组。", search,
    (db, args) => db.group.findMany({ where: find(args.query), select: namedFields, ...paging(args) }));
  tool("read", "get_group", "查看小组及其有效学生。", byId, (db, { id }) =>
    db.group.findFirstOrThrow({ where: { id, ...active }, select: { ...namedFields, students: studentRefs } }));
  tool("write", "create_group", "创建空小组。", named,
    (db, { name }) => db.group.create({ data: { userId, name }, select: namedFields }));
  tool("write", "rename_group", "修改小组名称。", rename, (db, { id, name }) =>
    db.group.update({ where: { ...active, id }, data: { name }, select: namedFields }));
  tool("write", "delete_group", "软删除小组，保留学生及其流水。", byId, (db, { id }) =>
    db.group.update({ where: { ...active, id }, data: { deletedAt: new Date() }, select: { id: true } }));
  tool("write", "change_group_members", "批量添加或移除学生。若造成聚合体成员重复，整批取消。", members,
    (db, args) => changeMembers(db, userId, "group", args));

  tool("read", "list_clusters", "分页搜索聚合体。", search,
    (db, args) => db.cluster.findMany({ where: find(args.query), select: namedFields, ...paging(args) }));
  tool("read", "get_cluster", "查看直接成员、小组和整个聚合体的有效积分合计。", byId, async (db, { id }) => {
    const where = { ...active, id };
    const cluster = await db.cluster.findFirstOrThrow({ where, select: {
      ...namedFields, students: studentRefs, groups: { where: active, select: { id: true, name: true } },
    } });
    const membership = { clusters: { some: where } };
    const score = await db.transaction.aggregate({ where: { ...active, student: { ...active,
      OR: [membership, { groups: { some: { ...active, ...membership } } }],
    } }, _sum: { value: true } });
    return { ...cluster, score: score._sum.value ?? 0 };
  });
  tool("write", "create_cluster", "创建空聚合体。", named,
    (db, { name }) => db.cluster.create({ data: { name, userId }, select: namedFields }));
  tool("write", "rename_cluster", "修改聚合体名称。", rename, (db, { id, name }) =>
    db.cluster.update({ where: { ...active, id }, data: { name }, select: namedFields }));
  tool("write", "delete_cluster", "软删除聚合体，保留小组、学生和流水。", byId, (db, { id }) =>
    db.cluster.update({ where: { ...active, id }, data: { deletedAt: new Date() }, select: { id: true } }));
  tool("write", "change_cluster_members", "批量添加或移除直属学生及小组。学生只能通过一条路径加入。", members.extend({
    groupIds: z.array(id).max(100).default([]),
  }), (db, args) => changeMembers(db, userId, "cluster", args));
  return server;
}
