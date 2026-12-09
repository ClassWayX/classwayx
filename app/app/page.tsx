import {headers} from "next/headers";
import getSession from "@/utils/getSession";
import {requireUserId} from "@/utils/requireUserId";

export default async function Home() {
  const userId = await requireUserId("/");
  const requestHeaders = await headers();
  const {data} = await getSession(requestHeaders.get("cookie") ?? "");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold">ClassWayX</h1>
      <p>欢迎，{data?.user.username || data?.user.name || userId}</p>
    </main>
  );
}
