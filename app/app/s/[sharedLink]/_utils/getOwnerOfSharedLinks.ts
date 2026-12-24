import {getPrisma} from "@/lib/prisma";

export async function getOwnerOfSharedLinks(sharedLink: string) {
  const user = await getPrisma().sharedLink.findUnique({
    where: {
      deletedAt: null,
      linkId: sharedLink
    },
    select: {
      userId: true
    }
  })

  return user
}
