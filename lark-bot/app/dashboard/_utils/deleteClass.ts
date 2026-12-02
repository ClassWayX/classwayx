'use server'

import {requireUserId} from "@/utils/requireUserId";
import prisma from "@/lib/prisma";
import {revalidatePath} from "next/cache";

export async function deleteClass (classSoftId: number): Promise<void> {
  const userId = await requireUserId("/dashboard");
  await prisma.class.update({
    where: {
      class_soft_id: classSoftId,
      created_by_user_id: userId,
    },
    data: {
      class_soft_id: null,
      deleted_at: new Date()
    }
  });
  revalidatePath("/dashboard")
}