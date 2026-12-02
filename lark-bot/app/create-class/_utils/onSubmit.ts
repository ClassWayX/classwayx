'use server'

import {requireUserId} from "@/utils/requireUserId";
import {generateEncryptedApiKey} from "@/lib/classApiKey";
import * as z from 'zod';
import createClassFormSchema from "@/types/create-class/createClassFormSchema";
import {unpackData} from "@/app/create-class/_utils/unpackData";
import prisma from "@/lib/prisma";
import {PrismaClientKnownRequestError} from "@/app/generated/prisma/internal/prismaNamespace";
import {Err, Ok, Result} from "@/types/result";
import {SubmitError, SubmitOk} from "@/types/create-class/formSubmitResult";

export async function onSubmit(data: z.infer<typeof createClassFormSchema>): Promise<Result<SubmitOk, SubmitError>> {
  const userId = await requireUserId("/create-class");
  const unpackedData = unpackData(createClassFormSchema.parse(data));
  try {
    await prisma.class.create({
      data: {
        api_key_ciphertext: unpackedData.generateApiKey ? generateEncryptedApiKey() : null,
        class_soft_id: unpackedData.classSoftId,
        created_by_user_id: userId,
        class_name: unpackedData.className,
        push_urls: unpackedData.pushUrls,
      }
    });
  } catch (e) {
    if (e instanceof PrismaClientKnownRequestError) {
      if (e.code == 'P2002') {
        // 这里只能是 classSoftId 冲突了，所以就不加以额外判断了
        return Err({
          reason: "UNIQUE_CONSTRAINT_FAILED",
          constraint: "classSoftId",
        });
      }
    }
    throw e;
  }
  return Ok("OK");
}