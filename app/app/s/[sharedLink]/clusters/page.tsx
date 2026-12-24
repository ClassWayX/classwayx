import {getOwnerOfSharedLinks} from "@/app/s/[sharedLink]/_utils/getOwnerOfSharedLinks";
import {ClustersPageContent} from "@/app/dashboard/clusters/_components/ClustersPageContent";
import {notFound} from "next/navigation";
import {clusterSearchParamsSchema} from "@/app/dashboard/clusters/_utils/searchParams";

export default async function Clusters(props: PageProps<"/s/[sharedLink]/clusters">) {
  const params = await props.params;
  const owner = await getOwnerOfSharedLinks(params.sharedLink)

  if (owner === null) return notFound()

  return <ClustersPageContent
    validatedUserId={owner.userId}
    filters={clusterSearchParamsSchema.parse(await props.searchParams)} />
}