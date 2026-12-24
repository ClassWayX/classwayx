import { notFound } from "next/navigation";
import { GroupsPageContent } from "@/app/dashboard/groups/_components/GroupsPageContent";
import { groupSearchParamsSchema } from "@/app/dashboard/groups/_utils/searchParams";
import { getOwnerOfSharedLinks } from "../_utils/getOwnerOfSharedLinks";

export default async function SharedGroupsPage({ params, searchParams }: PageProps<"/s/[sharedLink]/groups">) {
  const { sharedLink } = await params;
  const owner = await getOwnerOfSharedLinks(sharedLink);
  if (!owner) notFound();

  const filters = groupSearchParamsSchema.parse(await searchParams);
  return <GroupsPageContent validatedUserId={owner.userId} filters={filters} />;
}
