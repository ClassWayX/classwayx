import { TransactionsPageContent } from "./_components/TransactionsPageContent";
import { transactionSearchParamsSchema } from "./_utils/searchParams";

export default async function TransactionsPage({ searchParams }: PageProps<"/dashboard/transactions">) {
  const filters = transactionSearchParamsSchema.parse(await searchParams);
  return <TransactionsPageContent validatedUserId={null} filters={filters} />;
}
