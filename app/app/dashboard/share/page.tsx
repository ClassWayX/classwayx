import { requireUserId } from "@/utils/requireUserId";
import { DataShareSettings } from "./_components/DataShareSettings";
import { getActiveSharedLinkId } from "./_utils/getActiveSharedLinkId";

export default async function SharePage() {
  const userId = await requireUserId("/dashboard/share");
  const linkId = await getActiveSharedLinkId(userId);
  const sharedLink = linkId ? new URL(`/s/${linkId}`, process.env.APP_PUBLIC_URL).href : null;

  return <DataShareSettings sharedLink={sharedLink} />;
}
