import { ClustersPageContent } from "./_components/ClustersPageContent";
import { clusterSearchParamsSchema } from "./_utils/searchParams";

export default async function ClustersPage({ searchParams }: PageProps<"/dashboard/clusters">) {
  return <ClustersPageContent validatedUserId={null} filters={clusterSearchParamsSchema.parse(await searchParams)} />
}
