import { requireUserId } from "@/utils/requireUserId";
import { TransactionTable } from "../_components/TransactionTable";
import { formatQueryString } from "../_utils/searchParams";
import { TransactionFiltersForm } from "./_components/TransactionFiltersForm";
import { getTransactionHistory } from "./_utils/getTransactionHistory";
import { transactionSearchParamsSchema } from "./_utils/searchParams";

export default async function TransactionsPage({ searchParams }: PageProps<"/dashboard/transactions">) {
  const filters = transactionSearchParamsSchema.parse(await searchParams);
  const userId = await requireUserId("/dashboard/transactions" + formatQueryString(filters));
  const { students, groups, ledger } = await getTransactionHistory({ userId, filters });

  return (
    <section className="dashboard-page-enter flex flex-col gap-5">
      <h1 className="text-2xl font-extrabold">积分流水</h1>
      <TransactionFiltersForm filters={filters} students={students} groups={groups} />
      <TransactionTable ledger={ledger} filters={filters} />
    </section>
  );
}
