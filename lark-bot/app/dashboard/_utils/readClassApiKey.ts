"use server"

import prisma from "@/lib/prisma";
import {requireUserId} from "@/utils/requireUserId";
import {decryptApiKey} from "@/lib/classApiKey";

export async function readClassApiKey(classId: number) {
  const userId = await requireUserId("/dashboard");
  const record = await prisma.class.findUnique({
    where: {class_id: classId, created_by_user_id: userId, deleted_at: null},
    select: {api_key_ciphertext: true},
  });
  if (!record?.api_key_ciphertext) throw new Error("无法读取班级 API Key");
  return decryptApiKey(record.api_key_ciphertext);
}
