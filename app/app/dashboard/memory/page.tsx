import { Separator } from "@/components/ui/separator";
import { getPrisma } from "@/lib/prisma";
import { requireUserId } from "@/utils/requireUserId";
import { EmptyRecords } from "../_components/EmptyRecords";
import { formatDateTime } from "../_utils/formatDate";
import { MemoryDocument } from "./_components/MemoryDocument";

export default async function MemoryPage() {
  const userId = await requireUserId("/dashboard/memory");
  const memory = await getPrisma().mcpMemory.findUnique({
    where: { userId },
    select: {
      content: true,
      updatedAt: true,
    },
  });

  return (
    <section className="dashboard-page-enter flex flex-col gap-5">
      <header className="space-y-2">
        <h1 className="text-2xl font-extrabold">记忆</h1>
        <p className="text-sm text-muted-foreground">
          所有连接到此账号的 AI 都能读取这些约定。要修改记忆，请使用读写 Key 告诉 AI 需要记住或忘记什么。
        </p>
        {memory?.content && (
          <p className="text-sm text-muted-foreground">
            最后更新于 <time dateTime={memory.updatedAt.toISOString()}>{formatDateTime(memory.updatedAt)}</time>
          </p>
        )}
      </header>
      <Separator />
      {memory?.content ? (
        <MemoryDocument content={memory.content} />
      ) : (
        <EmptyRecords
          title="还没有记忆"
          hint="试着对 AI 说「请在 ClassWayX 中记住，以后我说的赛季就是聚合体。」"
        />
      )}
    </section>
  );
}
