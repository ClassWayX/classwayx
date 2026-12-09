import "server-only";

import {z} from "zod";

export default async function getSession(cookie: string): Promise<sessionResultType> {
  const result = await fetch('http://auth:3000/api/auth/microservices/get-session', {
    headers: {
      'Auth-Api-Key': process.env.AUTH_API_KEY ?? '',
      'cookie': cookie,
    }
  })

  return sessionResultSchema.parse(await result.json());
}

const sessionResultSchema = z.object({
  status: z.number(),
  data: z.object({
    session: z.object({
      expiresAt: z.string(),
      token: z.string(),
      createdAt: z.string(),
      updatedAt: z.string(),
      ipAddress: z.string().nullish().optional(),
      userAgent: z.string().nullish().optional(),
      userId: z.string(),
      id: z.string(),
    }),
    user: z.object({
      name: z.string(),
      email: z.string(),
      emailVerified: z.boolean(),
      image: z.string().nullish().optional(),
      createdAt: z.string(),
      updatedAt: z.string(),
      username: z.string().nullish().optional(),
      id: z.string(),
    }),
  }).nullish(),
  message: z.string().nullish(),
})

export type sessionResultType = z.infer<typeof sessionResultSchema>
