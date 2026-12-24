"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/components/ui/toast";
import { changeDashboardSharing } from "../_utils/changeDashboardSharing";
import { DataShareView } from "./DataShareView";

export function DataShareSettings({ sharedLink }: { sharedLink: string | null }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function changeSharing(isShared: boolean) {
    if (pending) return;

    startTransition(async () => {
      try {
        await changeDashboardSharing(isShared);
      } catch {
        toast.add({
          type: "error",
          title: "更新分享状态失败",
          description: "请稍后重试。",
        });
        router.refresh();
      }
    });
  }

  return (
    <DataShareView
      sharedLink={sharedLink}
      isShared={sharedLink !== null}
      onIsSharedChange={changeSharing}
      isPending={pending}
    />
  );
}
