import "server-only";
import { getPrisma } from "@/lib/prisma";

export async function getActiveSharedLinkId(userId: string) {
  const link = await getPrisma().sharedLink.findFirst({
    where: {
      userId,
      deletedAt: null,
    },
    select: { linkId: true },
  });

  return link?.linkId ?? null;
}
