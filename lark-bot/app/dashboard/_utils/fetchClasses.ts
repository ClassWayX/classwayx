import prisma from "@/lib/prisma";
import {FetchFailure, FetchSuccess} from "@/types/dashboard/fetchClassesResult";
import {Err, Ok, Result} from "@/types/result";

export async function fetchClasses(userId: string): Promise<Result<FetchSuccess, FetchFailure>> {
  try {
    const res = await prisma.class.findMany({
      select: {
        class_id: true,
        api_key_ciphertext: true,
        class_name: true,
        class_soft_id: true,
        created_at: true,
      },
      where: {
        created_by_user_id: userId,
        deleted_at: null
      },
      orderBy: {
        created_at: 'desc',
      },
    });
    return Ok(res.map(
      ({api_key_ciphertext, ...item}) => ({...item,
        hasApiKey: api_key_ciphertext !== null
      })
    ));
  } catch (e) {
    return Err((e as Error).message);
  }
}