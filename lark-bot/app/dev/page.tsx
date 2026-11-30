import { headers } from "next/headers";
import { notFound } from "next/navigation";
import CheckHeaders from "@/app/dev/_components/check-headers";
import GetSession from "@/app/dev/_components/get-session";

export default async function Dev() {
  if (process.env.NODE_ENV !== "development") return notFound();

  const h = await headers()
  const headerEntries = Array.from(h.entries());

  return (
    <>
      <h1 className={"text-2xl font-bold"}>开发调试页面</h1>
      <CheckHeaders headerEntries={headerEntries} />
      <GetSession cookie={h.get('cookie') ?? ''}></GetSession>
    </>
  );
}
