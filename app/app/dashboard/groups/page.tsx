import { GroupsPageContent } from "./_components/GroupsPageContent";
import { groupSearchParamsSchema } from "./_utils/searchParams";

export default async function GroupsPage({ searchParams }: PageProps<"/dashboard/groups">) {
  const filters = groupSearchParamsSchema.parse(await searchParams);
  return <GroupsPageContent validatedUserId={null} filters={filters} />;
}
