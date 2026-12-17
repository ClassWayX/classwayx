import "server-only";
import type { Cluster } from "@/app/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import {
  findMemberScores,
  nameFields,
  type ClusterRange,
  type ScoreDirectory,
  type ScoreEntry,
  type StudentScore,
} from "../../_utils/memberScores";
import { findTransactionPage, type TransactionPage } from "../../_utils/findTransactionPage";
import type { ClusterFilters } from "./searchParams";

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
