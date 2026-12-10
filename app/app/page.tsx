import {requireUserId} from "@/utils/requireUserId";

export default async function Home() {
  const userId = await requireUserId("/");

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-start justify-center gap-4 px-6">
      <h1 className="text-2xl font-semibold">ClassWayX</h1>
      <p>欢迎，用户 ID {userId}</p>
    </main>
  );
}
