import {notFound} from "next/navigation";
import {getAuth} from "@/lib/auth";
import {headers} from "next/headers";

export const instant = false

export default async function Dev() {
  if (process.env.NODE_ENV !== "development") return notFound();

  const session = await getAuth().api.getSession({ headers: (await headers())})
  console.log("session: ", session?.session.userId)

  return <></>
}