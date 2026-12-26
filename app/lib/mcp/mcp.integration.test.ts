import { randomUUID, createHash } from "node:crypto";
import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/mcp/route";
import { getClusterDashboard } from "@/app/dashboard/clusters/_utils/getClusterDashboard";
import { clusterSearchParamsSchema, type ClusterFilters } from "@/app/dashboard/clusters/_utils/searchParams";
import { authenticateKey, generateKey, listKeys, rotateKey } from "./keys";
import { getPrisma } from "@/lib/prisma";

vi.mock("server-only", () => ({}));

const url = new URL("https://classwayx.example/api/mcp");

it("requires Bearer authentication without Origin and rejects every supplied Origin", async () => {
  expect((await POST(new Request(url, { method: "POST" }))).status).toBe(401);
  for (const origin of [url.origin, "https://unknown.example", "null", ""]) {
    const request = new Request(url, { method: "POST", headers: { origin } });
    expect((await POST(request)).status).toBe(403);
  }
});

// Run against a migrated, disposable PostgreSQL database with the app schema.
const databaseUrl = process.env.MCP_TEST_DATABASE_URL;
describe.skipIf(!databaseUrl)("MCP over Streamable HTTP", () => {
  const alice = randomUUID();
  const bob = randomUUID();
  const clients: Client[] = [];
  let reader: Client;
  let writer: Client;
  let other: Client;

  async function connect(key: string) {
    const client = new Client({ name: "integration-test", version: "1" });
    await client.connect(new StreamableHTTPClientTransport(url, {
      requestInit: { headers: { Authorization: `Bearer ${key}` } },
      fetch: (input, init) => POST(new Request(input, init)),
    }));
    clients.push(client);
    return client;
  }
  async function invoke(client: Client, name: string, args: Record<string, unknown>) {
    if (name !== "read_memory" && name !== "edit_memory" && !("memoryVersion" in args)) {
      const memory = await invoke(client, "read_memory", {});
      args = {
        ...args,
        memoryVersion: memory.version,
      };
    }
    const result = await client.callTool({ name, arguments: args });
    const item = result.content[0];
    if (item.type !== "text" || result.isError) throw new Error(item.type === "text" ? item.text : "Invalid response");
    return JSON.parse(item.text);
  }
  const create = (kind: string, name: string) => invoke(writer, "create_" + kind, { name });
  const add = (kind: string, id: string, studentIds: string[], groupIds?: string[]) =>
    invoke(writer, "change_" + kind + "_members", { id, operation: "add", studentIds, groupIds });

  beforeAll(async () => {
    vi.stubEnv("APP_USER_DATABASE_URL", databaseUrl!);
    expect(await listKeys(alice)).toEqual([]);
    const attempts = await Promise.all([generateKey(alice, "READ"), generateKey(alice, "READ")]);
    const issued = attempts.filter(item => item !== null);
    expect(issued).toHaveLength(1);
    const { key } = issued[0];
    expect(key).toMatch(/^cwx_r_/);
    const stored = await getPrisma().mcpApiKey.findFirstOrThrow({ where: { userId: alice } });
    expect(stored.keyHash).toBe(createHash("sha256").update(key).digest("hex"));
    expect(await authenticateKey("Bearer " + key.replace("cwx_r_", "cwx_rw_"))).toBeNull();
    expect(await listKeys(alice)).toEqual([{ scope: "READ", createdAt: stored.createdAt }]);
    reader = await connect(key);
    const rw = await generateKey(alice, "READ_WRITE");
    expect(rw!.key).toMatch(/^cwx_rw_/);
    writer = await connect(rw!.key);
    other = await connect((await generateKey(bob, "READ_WRITE"))!.key);
  });

  afterAll(async () => {
    await Promise.all(clients.map(client => client.close()));
    const db = getPrisma();
    const filter = { where: { userId: { in: [alice, bob] } } };
    await db.$transaction([db.transaction.deleteMany(filter), db.cluster.deleteMany(filter),
      db.group.deleteMany(filter), db.student.deleteMany(filter), db.mcpMemory.deleteMany(filter), db.mcpApiKey.deleteMany(filter)]);
    await db.$disconnect();
    vi.unstubAllEnvs();
  });

  it("rotates only the confirmed key and rejects concurrent stale confirmations", async () => {
    const old = (await generateKey(bob, "READ"))!;
    const rotate = () => rotateKey(bob, "READ", old.record.createdAt);
    const issued = (await Promise.all([rotate(), rotate()])).filter(result => result !== null);
    expect(issued).toHaveLength(1);
    expect(await rotate()).toBeNull();
    const rejected = await POST(new Request(url, { method: "POST", headers: { Authorization: "Bearer " + old.key } }));
    expect(rejected.status).toBe(401);
    const replacement = await connect(issued[0].key);
    expect((await replacement.listTools()).tools.map(tool => tool.name)).not.toContain("create_student");
    expect((await other.listTools()).tools.map(tool => tool.name)).toContain("create_student");
    expect((await reader.listTools()).tools.length).toBeGreaterThan(0);
    expect(await listKeys(bob)).toHaveLength(2);
  });

  it("authenticates discovery and enforces read-only tools on direct calls", async () => {
    const names = (await reader.listTools()).tools.map(tool => tool.name);
    expect(names).toContain("get_cluster");
    expect(names).not.toContain("create_student");
    await expect(invoke(reader, "create_student", { name: "x" })).rejects.toThrow();
  });

  it("shares a stable empty version and gates every business tool by account and version", async () => {
    const [first, second] = await Promise.all([reader, writer].map(client => invoke(client, "read_memory", {})));
    expect(first.content).toBe("");
    expect(first).toEqual(second);
    expect((await reader.listTools()).tools.map(tool => tool.name)).not.toContain("edit_memory");
    const edit = {
      version: first.version,
      oldText: "",
      newText: "迟到扣 3 分",
    };
    await expect(invoke(reader, "edit_memory", edit)).rejects.toThrow();
    for (const tool of (await writer.listTools()).tools) {
      if (!["read_memory", "edit_memory"].includes(tool.name)) {
        expect(tool.inputSchema.required).toContain("memoryVersion");
      }
    }
    await expect(invoke(reader, "list_students", { memoryVersion: undefined })).rejects.toThrow("read_memory");
    const race = await Promise.allSettled([invoke(writer, "edit_memory", edit), invoke(writer, "edit_memory", edit)]);
    expect(race.filter(result => result.status === "fulfilled")).toHaveLength(1);
    const current = await invoke(reader, "read_memory", {});
    expect(current.content).toBe(edit.newText);
    expect(current.version).not.toBe(first.version);
    await expect(invoke(writer, "edit_memory", edit)).rejects.toThrow("MEMORY_VERSION_MISMATCH");
    await expect(invoke(other, "list_students", { memoryVersion: current.version })).rejects.toThrow("MEMORY_VERSION_MISMATCH");
    await expect(invoke(reader, "list_students", { memoryVersion: first.version })).rejects.toThrow("MEMORY_VERSION_MISMATCH");
    await expect(invoke(writer, "create_student", {
      name: "旧版本",
      memoryVersion: first.version,
    })).rejects.toThrow("MEMORY_VERSION_MISMATCH");
    expect(await invoke(reader, "list_students", { memoryVersion: current.version })).toEqual([]);
  });

  it("edits unique literal text, enforces the UTF-8 limit and rotates the version on clearing", async () => {
    const { version } = await invoke(other, "read_memory", {});
    const replace = (version: string, oldText: string, newText: string) => invoke(other, "edit_memory", {
      version,
      oldText,
      newText,
    });
    const full = "甲".repeat(5461) + "x";
    const created = await replace(version, "", full);
    await expect(replace(created.version, "甲甲", "")).rejects.toThrow("多处");
    await expect(replace(created.version, "x", "字")).rejects.toThrow("16 KiB");
    await expect(replace(created.version, "y", "")).rejects.toThrow("找不到");
    await expect(replace(created.version, "", "a")).rejects.toThrow("为空");
    const edited = await replace(created.version, "甲x", "$&");
    const memory = await invoke(other, "read_memory", {});
    expect(memory.content).toBe(full.slice(0, -2) + "$&");
    expect(memory.version).toBe(edited.version);
    expect(await replace(edited.version, "$&", "$&")).toEqual(edited);
    const cleared = await replace(edited.version, memory.content, "");
    expect(cleared.version).not.toBe(version);
    expect((await invoke(other, "read_memory", {})).content).toBe("");
  });

  it("scopes searches, details, writes and relationship targets to the key owner", async () => {
    const student = await create("student", "同名");
    await invoke(other, "create_student", { name: "同名" });
    expect(await invoke(other, "list_students", { query: "同名" })).toHaveLength(1);
    await expect(invoke(other, "get_student", { id: student.id })).rejects.toThrow();
    await expect(invoke(other, "rename_student", { id: student.id, name: "x" })).rejects.toThrow();
    const group = await invoke(other, "create_group", { name: "B" });
    await expect(invoke(other, "change_group_members", {
      id: group.id, studentIds: [student.id], operation: "add",
    })).rejects.toThrow();
  });

  it("rejects all overlapping membership paths and rolls back the whole change", async () => {
    const { id: student } = await create("student", "组员");
    const { id: second } = await create("student", "其他学生");
    const { id: group } = await create("group", "一组");
    const { id: group2 } = await create("group", "二组");
    const { id: cluster } = await create("cluster", "年级");
    await add("cluster", cluster, [], [group, group2]);
    const race = await Promise.allSettled([add("group", group, [student]), add("group", group2, [student])]);
    expect(race.filter(item => item.status === "fulfilled")).toHaveLength(1);
    await expect(add("cluster", cluster, [second, student])).rejects.toThrow("重复");
    expect((await invoke(reader, "get_cluster", { id: cluster })).students).toEqual([]);
    await add("cluster", cluster, [second]);
    await expect(add("cluster", cluster, [second])).rejects.toThrow("已加入");
    const { id: group3 } = await create("group", "三组");
    await add("group", group3, [student]);
    await expect(add("cluster", cluster, [], [group3])).rejects.toThrow("重复");
    await invoke(writer, "change_cluster_members", { id: cluster, operation: "remove", studentIds: [second] });
    expect((await invoke(reader, "get_cluster", { id: cluster })).students).toEqual([]);
  });

  it("filters backdated transactions by business time and supports open cluster bounds", async () => {
    const { id: studentId } = await create("student", "补录");
    const args = { studentId, value: 3, description: "课堂表现" };
    const before = Date.now();
    const current = await invoke(writer, "create_transaction", args);
    expect(Date.parse(current.time)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(current.time)).toBeLessThanOrEqual(Date.now());

    const startTime = "2025-01-01T00:00:00.000Z";
    const endTime = "2025-01-02T00:00:00.000Z";
    const row = await invoke(writer, "create_transaction", { ...args, time: "2025-01-01T08:00:00+08:00" });
    expect(row.time).toBe(startTime);
    const edited = await invoke(writer, "update_transaction", { id: current.id, time: endTime });
    expect(edited).toMatchObject({ time: endTime, createdAt: current.createdAt });
    expect(await invoke(reader, "list_transactions", { studentId, from: startTime, until: endTime })).toEqual([row]);

    const { id } = await invoke(writer, "create_cluster", { name: "时间范围", startTime, endTime });
    await add("cluster", id, [studentId]);
    const read = () => invoke(reader, "get_cluster", { id });
    expect(await read()).toMatchObject({ startTime, endTime, score: 3 });
    await invoke(writer, "update_cluster_time_range", { id, startTime: endTime, endTime: null });
    expect(await read()).toMatchObject({ startTime: endTime, endTime: null, score: 3 });
    await invoke(writer, "update_cluster_time_range", { id, startTime: null });
    expect(await read()).toMatchObject({ startTime: null, endTime: null, score: 6 });
  });

  it("keeps dashboard totals in sync with MCP while filtering only the ledger", async () => {
    const { id: directStudentId } = await create("student", "直属");
    const { id: groupMemberId } = await create("student", "组员");
    const { id: groupId } = await create("group", "统计组");
    const startTime = "2026-01-01T00:00:00Z";
    const endTime = "2026-01-02T00:00:00Z";
    const { id: clusterId } = await invoke(writer, "create_cluster", {
      name: "混合成员",
      startTime,
      endTime,
    });
    await add("group", groupId, [groupMemberId]);
    await add("cluster", clusterId, [directStudentId], [groupId]);

    const directStudentEntry = {
      studentId: directStudentId,
      value: 5,
      description: "补录",
      time: startTime,
    };
    await invoke(writer, "create_transaction", directStudentEntry);
    await invoke(writer, "create_transaction", { ...directStudentEntry, studentId: groupMemberId, value: -2 });
    await invoke(writer, "create_transaction", { ...directStudentEntry, time: endTime });

    async function loadDashboard(selection: Partial<ClusterFilters> = {}) {
      const filters = clusterSearchParamsSchema.parse({ clusterId, ...selection });
      const { dashboard } = await getClusterDashboard({ userId: alice, filters });
      return dashboard;
    }

    const cluster = await invoke(reader, "get_cluster", { id: clusterId });
    expect(cluster.score).toBe(3);
    expect(await loadDashboard()).toMatchObject({
      totalScore: cluster.score,
      transactionCount: 2,
      ledger: { totalScore: cluster.score },
    });
    expect(await loadDashboard({ groupId })).toMatchObject({
      directStudents: [{ score: 5 }],
      groups: [{ score: -2 }],
      totalScore: cluster.score,
      ledger: { totalScore: -2 },
    });

    const individual = await loadDashboard({ studentId: directStudentId });
    expect(individual?.ledger.totalScore).toBe(5);

    const otherUser = await getClusterDashboard({
      userId: bob,
      filters: clusterSearchParamsSchema.parse({ clusterId }),
    });
    expect(otherUser.dashboard).toBeNull();

    await invoke(writer, "delete_group", { id: groupId });
    expect((await loadDashboard())?.ledger.totalScore).toBe(5);
  });

  it("edits scores and atomically soft-deletes active transactions with the student", async () => {
    const { id } = await create("student", "记分");
    const { id: cluster } = await create("cluster", "统计");
    await add("cluster", cluster, [id]);
    const args = { studentId: id, value: 5.5, description: "参与" };
    const old = await invoke(writer, "create_transaction", args);
    await invoke(writer, "delete_transaction", { id: old.id });
    const db = getPrisma();
    const previous = await db.transaction.findUniqueOrThrow({ where: { id: old.id } });
    const row = await invoke(writer, "create_transaction", args);
    expect(row.value).toBe(5.5);
    await invoke(writer, "update_transaction", { id: row.id, value: -3.25 });
    expect((await invoke(reader, "get_cluster", { id: cluster })).score).toBe(-3.25);
    expect((await invoke(reader, "get_student", { id })).score).toBe(-3.25);
    const deleted = await invoke(writer, "delete_student", { id });
    expect(deleted.deletedTransactions).toBe(1);
    expect(await invoke(reader, "list_transactions", { studentId: id })).toEqual([]);
    expect((await invoke(reader, "get_cluster", { id: cluster })).score).toBe(0);
    expect((await db.transaction.findUniqueOrThrow({ where: { id: row.id } })).deletedAt?.toISOString()).toBe(deleted.deletedAt);
    expect((await db.transaction.findUniqueOrThrow({ where: { id: old.id } })).deletedAt).toEqual(previous.deletedAt);
    await expect(invoke(writer, "create_transaction", args)).rejects.toThrow();
  });
});
