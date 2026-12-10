import Link from "next/link";
import {buttonVariants} from "@/components/ui/button";
import {requireUserProfile} from "@/utils/requireUserProfile";

export default async function Home() {
  const user = await requireUserProfile("/");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold">ClassWayX</h1>
      <p>欢迎，{user.username ?? user.name}</p>
      <Link href="/dashboard" className={buttonVariants()}>前往控制台</Link>
    </main>
  );
}
