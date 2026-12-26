import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import { Prisma, type McpScope } from "@/app/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { editMemory, MemoryVersionError, readMemory, requireMemoryVersion } from "./memory";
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
const value = z.number();
const description = z.string();
const namedFields = { id: true, name: true, createdAt: true } as const;
const clusterFields = { ...namedFields, startTime: true, endTime: true } as const;
const transactionFields = { id: true, studentId: true, value: true, description: true, time: true, createdAt: true } as const;
type Db = Prisma.TransactionClient;

function paging({ offset, limit }: z.output<typeof page>) {
  return { skip: offset, take: limit, orderBy: { id: "asc" as const } };
}

export function createServer(userId: string, scope: McpScope) {
  const server = new McpServer({
    name: "classwayx",
    version: "1.0.0",
  }, {
    instructions: "处理 ClassWayX 请求前先调用 read_memory，参考用户约定理解请求，当次明确指令优先。所有业务工具都需要最新 memoryVersion。仅在用户明确要求记住、修改或忘记时编辑记忆。",
  });
  const active = { userId, deletedAt: null };
  const activeTransaction = { ...active, student: active };
  const find = (query?: string) => ({ ...active, name: { contains: query, mode: "insensitive" as const } });

  function register<S extends z.ZodRawShape>(access: "read" | "write", toolName: string, summary: string,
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
          }, { isolationLevel: access === "read" && toolName !== "read_memory" ? "RepeatableRead" : "ReadCommitted" });
          return { content: [{ type: "text", text: JSON.stringify(result) }] };
        } catch (error) {
          let message = "操作未完成，请稍后重试。";
          if (error instanceof BusinessError) message = error.message;
          if (error instanceof MemoryVersionError) {
            message = JSON.stringify({
              error: "MEMORY_VERSION_MISMATCH",
              message: error.message,
            });
          }
          if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
            message = "找不到指定的有效记录。";
          }
          return { isError: true, content: [{ type: "text", text: message }] };
        }
      });
  }

  const version = z.uuid({ error: "请调用 read_memory 获取有效的记忆版本 UUID。" }).describe("请先调用 read_memory，使用 read_memory 或 edit_memory 返回的最新 version。");
  const requiredVersion = z.object({ memoryVersion: version });

  register("read", "read_memory", "处理 ClassWayX 请求前读取账号的 Markdown 记忆和版本。空记忆也有版本。", z.object({}),
    db => readMemory(db, userId));
  register("write", "edit_memory", "仅按用户明确要求精确替换一处记忆，全文上限 16 KiB（UTF-8）。返回最新 version。", z.object({
    version,
    oldText: z.string().describe("唯一匹配的连续原文，包含空格和换行。仅首次写入空记忆时传空串。"),
    newText: z.string().describe("替换后的片段，传空串删除。追加时保留定位原文并附上新内容。"),
  }), (db, input) => editMemory(db, userId, input));

  function tool<S extends z.ZodRawShape>(
    access: "read" | "write",
    toolName: string,
    summary: string,
    inputSchema: z.ZodObject<S>,
    run: (db: Db, input: z.output<z.ZodObject<S>>) => Promise<unknown>,
  ) {
    const schema = inputSchema.extend(requiredVersion.shape);
    register(access, toolName, summary + " 请先调用 read_memory。", schema, async (db, input) => {
      await requireMemoryVersion(db, userId, requiredVersion.parse(input).memoryVersion);
      // 业务工具会将参数展开到 Prisma，不能把版本字段传入业务表。
      return run(db, inputSchema.parse(input));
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
  tool("read", "list_transactions", "分页查询有效流水，可按学生 ID 和业务时间 time 筛选（含起点，不含终点）。",
    page.extend({ studentId: id.optional(), from: dates.optional(), until: dates.optional() }),
    (db, args) => db.transaction.findMany({ where: {
      ...activeTransaction, studentId: args.studentId, time: { gte: args.from, lt: args.until },
    }, select: transactionFields, ...paging(args) }));
  tool("read", "get_transaction", "查看一笔有效积分流水。", byId,
    (db, { id }) => db.transaction.findFirstOrThrow({ where: { ...activeTransaction, id }, select: transactionFields }));
  tool("write", "create_transaction", "为指定学生记录积分和说明，积分支持小数。省略 time 时使用当前时间。补录时请指定实际发生时间，例如今天可以补录昨天的流水。",
    z.object({ studentId: id, value, description, time: dates.optional().describe("业务发生时间（含时区的 ISO 8601），省略时使用当前时间。") }),
    async (db, args) => {
      await db.student.findFirstOrThrow({ where: { ...active, id: args.studentId }, select: { id: true } });
      return db.transaction.create({ data: { userId, ...args, time: args.time ?? new Date() }, select: transactionFields });
    });
  tool("write", "update_transaction", "修改已有流水的分值、说明或业务时间 time，创建时间 createdAt 保持不变。", byId.extend({
    value: value.optional(), description: description.optional(), time: dates.optional(),
  }), async (db, { id, value, description, time }) => {
    if (value === undefined && description === undefined && time === undefined) throw new BusinessError("请选择要修改的字段。");
    return db.transaction.update({ where: { ...activeTransaction, id }, data: { value, description, time }, select: transactionFields });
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

  const range = { startTime: dates.nullish(), endTime: dates.nullish() };
  const clusterNamePath = "名称用 / 分隔各级文件夹和聚合体名称，例如 本学期/第一周/出勤。用 // 表示名称中的字面斜杠，例如 出勤//迟到 显示为 出勤/迟到。";
  tool("read", "list_clusters", "分页搜索聚合体。", search,
    (db, args) => db.cluster.findMany({ where: find(args.query), select: clusterFields, ...paging(args) }));
  tool("read", "get_cluster", "查看直接成员、小组和按流水业务时间统计的有效积分合计（含起点，不含终点）。", byId, async (db, { id }) => {
    const where = { ...active, id };
    const cluster = await db.cluster.findFirstOrThrow({ where, select: {
      ...clusterFields, students: studentRefs, groups: { where: active, select: { id: true, name: true } },
    } });
    const membership = { clusters: { some: where } };
    const score = await db.transaction.aggregate({ where: {
      ...active, time: { gte: cluster.startTime ?? undefined, lt: cluster.endTime ?? undefined },
      student: { ...active,
        OR: [membership, { groups: { some: { ...active, ...membership } } }],
      },
    }, _sum: { value: true } });
    return { ...cluster, score: score._sum.value ?? 0 };
  });
  tool("write", "create_cluster", "创建空聚合体，可指定业务时间范围（含起点，不含终点），省略或传 null 表示该侧不限。" + clusterNamePath, named.extend(range),
    (db, args) => db.cluster.create({ data: { ...args, userId }, select: clusterFields }));
  tool("write", "update_cluster_time_range", "修改统计的业务时间范围（含起点，不含终点）。省略的边界保持不变，传 null 清除该侧限制。",
    byId.extend(range), (db, { id, startTime, endTime }) => {
      if (startTime === undefined && endTime === undefined) throw new BusinessError("请指定要修改的时间边界。");
      return db.cluster.update({ where: { ...active, id }, data: { startTime, endTime }, select: clusterFields });
    });
  tool("write", "rename_cluster", "修改聚合体名称，可通过修改名称中的路径移动聚合体。" + clusterNamePath, rename, (db, { id, name }) =>
    db.cluster.update({ where: { ...active, id }, data: { name }, select: clusterFields }));
  tool("write", "delete_cluster", "软删除聚合体，保留小组、学生和流水。", byId, (db, { id }) =>
    db.cluster.update({ where: { ...active, id }, data: { deletedAt: new Date() }, select: { id: true } }));
  tool("write", "change_cluster_members", "批量添加或移除直属学生及小组。学生只能通过一条路径加入。", members.extend({
    groupIds: z.array(id).max(100).default([]),
  }), (db, args) => changeMembers(db, userId, "cluster", args));
  return server;
}
