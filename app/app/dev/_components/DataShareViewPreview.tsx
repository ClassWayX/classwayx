"use client";

import { useState, useTransition } from "react";
import { DataShareView } from "@/app/dashboard/share/_components/DataShareView";

export function DataShareViewPreview() {
  const [isShared, setIsShared] = useState(false);
  const [isPending, startTransition] = useTransition();

  function toggleShare(checked: boolean) {
    startTransition(async () => {
      await new Promise<void>((resolve) => setTimeout(resolve, 600));
      startTransition(() => setIsShared(checked));
    });
  }

  return (
    <DataShareView
      sharedLink={isShared ? "https://example.com/share/demo" : null}
      isShared={isShared}
      onIsSharedChange={toggleShare}
      isPending={isPending}
    />
  );
}
