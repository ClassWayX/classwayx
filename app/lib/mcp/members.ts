import type { Prisma } from "@/app/generated/prisma/client";

export class BusinessError extends Error {}

type MembershipChange = {
  id: string;
  operation: "add" | "remove";
  studentIds: string[];
  groupIds?: string[];
};

function validateIds(ids: string[]) {
  if (new Set(ids).size !== ids.length) throw new BusinessError("同一批次包含重复的成员 ID。");
}

export async function changeMembers(tx: Prisma.TransactionClient, userId: string, kind: "group" | "cluster", change: MembershipChange) {
  const { id, operation, studentIds, groupIds = [] } = change;
  const active = { userId, deletedAt: null };
  const where = { ...active, id };
  validateIds(studentIds);
  validateIds(groupIds);
  if (!studentIds.length && !groupIds.length) throw new BusinessError("请选择至少一个成员。");

  const students = { ...active, id: { in: studentIds } };
  const groups = { ...active, id: { in: groupIds } };
  if (await tx.student.count({ where: students }) !== studentIds.length ||
      await tx.group.count({ where: groups }) !== groupIds.length) {
    throw new BusinessError("找不到指定的有效成员。");
  }

  const selectStudents = { where: students, select: { id: true } };
  const existing: { students: { id: string }[]; groups?: { id: string }[] } = kind === "group"
    ? await tx.group.findFirstOrThrow({ where, select: { students: selectStudents } })
    : await tx.cluster.findFirstOrThrow({ where, select: {
      students: selectStudents, groups: { where: groups, select: { id: true } },
    } });
  const existingCount = existing.students.length + (existing.groups?.length ?? 0);
  if (operation === "add" && existingCount > 0) throw new BusinessError("成员已加入。");
  if (operation === "remove" && existingCount !== studentIds.length + groupIds.length) {
    throw new BusinessError("部分成员未加入。");
  }

  const link = operation === "add" ? "connect" : "disconnect";
  const studentLinks = { [link]: studentIds.map(id => ({ id })) };
  if (kind === "group") {
    await tx.group.update({ where, data: { students: studentLinks } });
  } else {
    await tx.cluster.update({ where, data: {
      students: studentLinks, groups: { [link]: groupIds.map(id => ({ id })) },
    } });
  }
  if (operation === "add") {
    const affected = kind === "cluster" ? { id } : { groups: { some: { id } } };
    const members = { where: active, select: { id: true } };
    const clusters = await tx.cluster.findMany({ where: { ...active, ...affected }, select: {
      students: members, groups: { where: active, select: { students: members } },
    } });
    for (const cluster of clusters) {
      const seen = new Set(cluster.students.map(student => student.id));
      for (const group of cluster.groups) {
        for (const student of group.students) {
          if (seen.has(student.id)) throw new BusinessError("同一学生不能重复加入聚合体，本次变更已取消。");
          seen.add(student.id);
        }
      }
    }
  }
  return { id, operation, studentIds, groupIds };
}

