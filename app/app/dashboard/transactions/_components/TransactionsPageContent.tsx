import { requireUserId } from "@/utils/requireUserId";
import { TransactionTable } from "../../_components/TransactionTable";
import { formatQueryString } from "../../_utils/searchParams";
import { TransactionFiltersForm } from "./TransactionFiltersForm";
import { getTransactionHistory } from "../_utils/getTransactionHistory";
import type { TransactionFilters } from "../_utils/searchParams";

export async function TransactionsPageContent({ validatedUserId, filters }: {
  validatedUserId: string | null;
  filters: TransactionFilters;
}) {
  const userId = validatedUserId ?? await requireUserId("/dashboard/transactions" + formatQueryString(filters));
  const { students, groups, ledger } = await getTransactionHistory({ userId, filters });

  return (
    <section className="dashboard-page-enter flex flex-col gap-5">
      <h1 className="text-2xl font-extrabold">积分流水</h1>
      <TransactionFiltersForm filters={filters} students={students} groups={groups} />
      <TransactionTable ledger={ledger} filters={filters} />
    </section>
  );
}
