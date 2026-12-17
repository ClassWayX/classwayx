import "server-only";
import type { Prisma } from "@/app/generated/prisma/client";
import { getPagination } from "./pagination";
import type { TransactionSort } from "./searchParams";

type TransactionPageRequest = {
  db: Prisma.TransactionClient;
  where: Prisma.TransactionWhereInput;
  page: number;
  sort?: TransactionSort;
};

// Both the cluster ledger and the standalone transaction page use the same ordering and totals.
export async function findTransactionPage({ db, where, page, sort }: TransactionPageRequest) {
  const totals = await db.transaction.aggregate({
    where,
    _sum: { value: true },
    _count: true,
  });
  const pagination = getPagination(totals._count, page);

  const orderBy: Prisma.TransactionOrderByWithRelationInput[] = [
    { time: sort === "oldest" ? "asc" : "desc" },
    { id: "desc" },
  ];
  if (sort === "value") orderBy.unshift({ value: "desc" });

  const transactions = await db.transaction.findMany({
    where,
    orderBy,
    skip: pagination.offset,
    take: pagination.pageSize,
    select: {
      id: true,
      student: { select: { id: true, name: true } },
      time: true,
      createdAt: true,
      description: true,
      value: true,
    },
  });

  return {
    transactions,
    pagination,
    totalScore: totals._sum.value ?? 0,
  };
}

export type TransactionPage = Awaited<ReturnType<typeof findTransactionPage>>;
