"use client";

import { Button } from "@/components/ui/button";

export default function DashboardError({ retry }: { retry: () => void }) {
  return (
    <div role="alert" className="flex items-center gap-3 text-sm">
      数据加载失败，请稍后重试。
      <Button variant="outline" onClick={() => retry()}>
        重试
      </Button>
    </div>
  );
}
