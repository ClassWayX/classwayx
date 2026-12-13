import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="加载中" className="flex flex-col gap-4">
      <Skeleton className="h-8 w-40" />
      <Skeleton className="h-6 w-2/3" />
      <Skeleton className="h-56 w-full" />
    </div>
  );
}
