import { notFound } from "next/navigation";
import { TransactionsPageContent } from "@/app/dashboard/transactions/_components/TransactionsPageContent";
import { transactionSearchParamsSchema } from "@/app/dashboard/transactions/_utils/searchParams";
import { getOwnerOfSharedLinks } from "../_utils/getOwnerOfSharedLinks";

export default async function SharedTransactionsPage({ params, searchParams }: PageProps<"/s/[sharedLink]/transactions">) {
  const { sharedLink } = await params;
  const owner = await getOwnerOfSharedLinks(sharedLink);
  if (!owner) notFound();

  const filters = transactionSearchParamsSchema.parse(await searchParams);
  return <TransactionsPageContent validatedUserId={owner.userId} filters={filters} />;
}
