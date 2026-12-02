import {NextResponse} from "next/server";
import {Err, Ok, Result} from "@/types/result";
import {acceptsApiKey} from "@/lib/classApiKey";
import prisma from "@/lib/prisma";

export type queryPushUrlsSuccess = { push_urls: string[] }
export type queryPushUrlsFailure = NextResponse

export async function queryPushUrls(classSoftId: number, authorization: string | null): Promise<Result<queryPushUrlsSuccess, queryPushUrlsFailure>> {
  const databaseQueryResult = await prisma.class.findUnique({
    where: {
      class_soft_id: classSoftId,
    },
    select: {
      api_key_ciphertext: true,
      push_urls: true
    }
  });

  if (!databaseQueryResult) {
    return Err(NextResponse.json({
      code: "CLASS_ID_NOT_FOUND",
      message: "班级 id 不存在。",
      data: null,
    }, {
      status: 404
    }))
  }

  if (databaseQueryResult.api_key_ciphertext !== null &&
      !acceptsApiKey(databaseQueryResult.api_key_ciphertext, authorization)) {
    return Err(NextResponse.json({
      code: "INVALID_API_KEY",
      message: "需要有效的班级 API Key。",
      data: null,
    }, {
      status: 401,
      headers: {
        "WWW-Authenticate": "Bearer"
      }
    }));
  }
  return Ok({push_urls: databaseQueryResult.push_urls});
}