import "server-only";
import type { Cluster, Prisma } from "@/app/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import type { ClusterFilters } from "./searchParams";
import { findTransactionPage, type TransactionPage } from "./transactions";

const nameFields = { id: true, name: true } as const;
const directoryFields = { ...nameFields, createdAt: true } as const;

type ClusterRange = Pick<Cluster, "id" | "startTime" | "endTime">;

type ScoreRequest = {
  db: Prisma.TransactionClient;
  userId: string;
  cluster?: ClusterRange;
};

async function findMemberScores({ db, userId, cluster }: ScoreRequest) {
  const active = { userId, deletedAt: null };
  const groupFilter: Prisma.GroupWhereInput = { ...active };
  const studentFilter: Prisma.StudentWhereInput = { ...active };

  // Starting from Student ensures each person contributes once, regardless of membership path.
  if (cluster) {
    const inCluster = { some: { ...active, id: cluster.id } };
    groupFilter.clusters = inCluster;
    studentFilter.OR = [{ clusters: inCluster }, { groups: { some: groupFilter } }];
  }

  const groups = await db.group.findMany({
    where: groupFilter,
    select: directoryFields,
    orderBy: { id: "asc" },
  });
  const members = await db.student.findMany({
    where: studentFilter,
    select: {
      ...directoryFields,
      groups: {
        where: groupFilter,
        select: nameFields,
        orderBy: { id: "asc" },
      },
    },
    orderBy: { id: "asc" },
  });

  // Match MCP's [startTime, endTime) on business time, including backdated entries.
  const transactionFilter = {
    ...active,
    studentId: { in: members.map((student) => student.id) },
    time: {
      gte: cluster?.startTime ?? undefined,
      lt: cluster?.endTime ?? undefined,
    },
  };
  const totals = await db.transaction.groupBy({
    by: ["studentId"],
    where: transactionFilter,
    _sum: { value: true },
    _count: true,
  });
  const totalsByStudent = new Map(totals.map((total) => [total.studentId, total]));

  const students = members.map((student) => {
    const total = totalsByStudent.get(student.id);
    return {
      ...student,
      kind: "student" as const,
      score: total?._sum.value ?? 0,
      transactionCount: total?._count ?? 0,
    };
  });
  students.sort((first, second) => second.score - first.score);

  const membersByGroup = new Map<string, typeof students>();
  for (const student of students) {
    for (const group of student.groups) {
      const groupMembers = membersByGroup.get(group.id) ?? [];
      groupMembers.push(student);
      membersByGroup.set(group.id, groupMembers);
    }
  }

  const groupScores = groups.map((group) => {
    const groupMembers = membersByGroup.get(group.id) ?? [];
    const score = groupMembers.reduce((sum, student) => sum + student.score, 0);
    return {
      ...group,
      kind: "group" as const,
      students: groupMembers,
      score,
      average: groupMembers.length ? score / groupMembers.length : null,
    };
  });
  groupScores.sort((first, second) => second.score - first.score);

  return { students, groups: groupScores, transactionFilter };
}

export async function getScoreDirectory(userId: string) {
  return getPrisma().$transaction(
    async (db) => {
      const { students, groups } = await findMemberScores({ db, userId });
      return { students, groups };
    },
    { isolationLevel: "RepeatableRead" },
  );
}

type ScoreDirectory = Awaited<ReturnType<typeof getScoreDirectory>>;
export type StudentScore = ScoreDirectory["students"][number];
export type GroupScore = ScoreDirectory["groups"][number];
export type ScoreEntry = StudentScore | GroupScore;

export type ClusterDashboard = ScoreDirectory & {
  cluster: ClusterRange & { name: string };
  directStudents: StudentScore[];
  totalScore: number;
  transactionCount: number;
  selected?: ScoreEntry;
  ledger: TransactionPage;
};

type ClusterRequest = {
  userId: string;
  filters: ClusterFilters;
};

type ClusterDashboardResult = {
  clusters: Pick<Cluster, "id" | "name">[];
  dashboard: ClusterDashboard | null;
};

export async function getClusterDashboard({
  userId,
  filters,
}: ClusterRequest): Promise<ClusterDashboardResult> {
  return getPrisma().$transaction(
    async (db) => {
      const availableClusters = await db.cluster.findMany({
        where: { userId, deletedAt: null },
        select: {
          ...nameFields,
          startTime: true,
          endTime: true,
        },
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      });
      const clusters = availableClusters.map(({ id, name }) => ({ id, name }));
      const cluster = filters.clusterId
        ? availableClusters.find((candidate) => candidate.id === filters.clusterId)
        : availableClusters[0];
      if (!cluster) return { clusters, dashboard: null };

      const { students, groups, transactionFilter } = await findMemberScores({ db, userId, cluster });

      // The membership filter above includes only this cluster's groups. MCP disallows overlapping paths.
      const directStudents = students.filter((student) => student.groups.length === 0);
      const totalScore = students.reduce((sum, student) => sum + student.score, 0);
      const transactionCount = students.reduce((sum, student) => sum + student.transactionCount, 0);

      // Resolve the selection against this user's roster before narrowing the ledger.
      const selected =
        students.find((student) => student.id === filters.studentId) ??
        groups.find((group) => group.id === filters.groupId);

      if (selected?.kind === "student") {
        transactionFilter.studentId = { in: [selected.id] };
      } else if (selected?.kind === "group") {
        transactionFilter.studentId = { in: selected.students.map((student) => student.id) };
      }

      const ledger = await findTransactionPage({
        db,
        where: transactionFilter,
        page: filters.page,
      });

      return {
        clusters,
        dashboard: {
          cluster,
          students,
          groups,
          directStudents,
          totalScore,
          transactionCount,
          selected,
          ledger,
        },
      };
    },
    { isolationLevel: "RepeatableRead" },
  );
}
