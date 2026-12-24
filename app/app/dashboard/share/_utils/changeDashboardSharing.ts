"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUserId } from "@/utils/requireUserId";
import { setDataSharing } from "./setDataSharing";

export async function changeDashboardSharing(isShared: boolean) {
  const userId = await requireUserId("/dashboard/share");
  await setDataSharing({
    userId,
    isShared: z.boolean().parse(isShared), // isShared comes from client, so we have to check
  });

  revalidatePath("/dashboard/share");
}
