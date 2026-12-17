import "server-only";
import type { Prisma } from "@/app/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { findTransactionPage } from "../../_utils/findTransactionPage";
import type { TransactionFilters } from "./searchParams";

function beijingMidnight(date: string) {
  return new Date(date + "T00:00:00+08:00");
}

function transactionConditions(userId: string, filters: TransactionFilters) {
  const active = { userId, deletedAt: null };
  const student: Prisma.StudentWhereInput = { ...active };
  if (filters.groupId) {
    student.groups = { some: { ...active, id: filters.groupId } };
  }

  const where: Prisma.TransactionWhereInput = { ...active, student };
  if (filters.studentId) where.studentId = filters.studentId;
  if (filters.q) where.description = { contains: filters.q, mode: "insensitive" };
  if (filters.sign === "plus") where.value = { gt: 0 };
  if (filters.sign === "minus") where.value = { lt: 0 };
  if (filters.sign === "zero") where.value = 0;

  // Include the end date up to (but not including) the following midnight.
  const time: Prisma.DateTimeFilter = {};
  if (filters.from) time.gte = beijingMidnight(filters.from);
  if (filters.until) {
    const nextDay = beijingMidnight(filters.until);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);
    time.lt = nextDay;
  }

  return { ...where, time };
}

type TransactionRequest = {
  userId: string;
  filters: TransactionFilters;
};

export async function getTransactionHistory({ userId, filters }: TransactionRequest) {
  const activeRecords = {
    where: { userId, deletedAt: null },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  } as const;

  return getPrisma().$transaction(
    async (db) => {
      const students = await db.student.findMany(activeRecords);
      const groups = await db.group.findMany(activeRecords);
      const ledger = await findTransactionPage({
        db,
        where: transactionConditions(userId, filters),
        page: filters.page,
        sort: filters.sort,
      });

      return { students, groups, ledger };
    },
    { isolationLevel: "RepeatableRead" },
  );
}
