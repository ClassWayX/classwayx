import "server-only";
import { randomBytes } from "node:crypto";
import { Prisma } from "@/app/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";
import { getActiveSharedLinkId } from "./getActiveSharedLinkId";

export async function setDataSharing({ userId, isShared }: {
  userId: string;
  isShared: boolean;
}): Promise<string | null> {
  const prisma = getPrisma();

  if (!isShared) {
    await prisma.sharedLink.updateMany({
      where: {
        userId,
        deletedAt: null,
      },
      data: { deletedAt: new Date() },
    });
    return null;
  }

  for (let i = 0; i < 5; i++) {
    const activeLinkId = await getActiveSharedLinkId(userId);
    if (activeLinkId) return activeLinkId;

    const linkId = randomBytes(9).toString("base64url");
    try {
      await prisma.sharedLink.create({
        data: {
          linkId,
          userId,
        },
      });
      return linkId;
    } catch (error) {
      // A concurrent enable may have created an active link, or this ID may already exist.
      if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2002") {
        throw error;
      }
    }
  }

  throw new Error("Could not create a shared link");
}
