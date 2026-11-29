import { headers } from "next/headers";
import { notFound } from "next/navigation";
import CheckHeaders from "@/app/dev/_components/check-headers";

export default async function Dev() {
  if (process.env.NODE_ENV !== "development") return notFound();

  const headerEntries = Array.from((await headers()).entries());

  return (
    <>
      <h1 className={"text-2xl font-bold"}>开发调试页面</h1>
      <CheckHeaders headerEntries={headerEntries} />
    </>
  );
}
