"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";
import { Ellipsis } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

type ClusterPickerProps = {
  clusters: { id: string; name: string }[];
  currentName?: string;
};

export function ClusterPicker({ clusters, currentName }: ClusterPickerProps) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const searchText = search.trim().toLowerCase();
  const matches = clusters.filter((cluster) => cluster.name.toLowerCase().includes(searchText));

  function switchCluster(clusterId: string) {
    router.push("?" + new URLSearchParams({ clusterId }));
  }

  return (
    <Sheet onOpenChange={() => setSearch("")}>
      <SheetTrigger render={<Button variant="outline" className="max-w-full" />}>
        <span className="truncate">{currentName || "选择数据集"}</span>
        <Ellipsis data-icon="inline-end" />
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>切换数据集</SheetTitle>
        </SheetHeader>
        <div className="flex min-h-0 flex-col gap-3 px-4">
          <Input
            type="search"
            aria-label="搜索数据集"
            placeholder="搜索数据集"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="flex flex-col overflow-auto">
            {matches.map((cluster) => (
              <SheetClose
                key={cluster.id}
                render={<Button variant="ghost" className="justify-start" />}
                onClick={() => switchCluster(cluster.id)}
              >
                <span className="truncate">{cluster.name}</span>
              </SheetClose>
            ))}
            {!matches.length && <p>没有匹配的数据集</p>}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

type ClusterPanelProps = {
  views: { id: string; label: string; href: string }[];
  currentView: string;
  clearSelectionHref: string;
  selectedId?: string;
  children: React.ReactNode;
  ledger: React.ReactNode;
};

export function ClusterPanel({
  views,
  currentView,
  clearSelectionHref,
  selectedId,
  children,
  ledger,
}: ClusterPanelProps) {
  const router = useRouter();
  const panel = useRef<HTMLDivElement>(null);
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    if (!panel.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setIsCompact(entry.contentRect.width < 700);
    });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    // The main pane includes the margins and the space below short score lists.
    const main = panel.current?.closest("main");
    if (!main || !selectedId || isCompact) return;

    function clearOnBackgroundClick(event: MouseEvent) {
      if (!(event.target instanceof Element)) return;
      if (event.target.closest("a, button, input, [role=group], table, nav, h1, h2, p")) return;
      router.push(clearSelectionHref, { scroll: false });
    }

    main.addEventListener("click", clearOnBackgroundClick);
    return () => main.removeEventListener("click", clearOnBackgroundClick);
  }, [selectedId, isCompact, clearSelectionHref, router]);

  function switchView([viewId]: string[]) {
    const nextView = views.find((view) => view.id === viewId);
    if (nextView) router.push(nextView.href, { scroll: false });
  }

  return (
    <div ref={panel} className="grid gap-6 @min-[700px]:grid-cols-[1.2fr_1fr]">
      <section className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">积分统计</h2>
          {views.length > 1 && (
            <ToggleGroup
              aria-label="积分视图"
              value={[currentView]}
              className="flex border"
              onValueChange={switchView}
            >
              {views.map((view) => (
                <Toggle
                  key={view.id}
                  value={view.id}
                  className={buttonVariants({
                    size: "sm",
                    variant: currentView === view.id ? "secondary" : "ghost",
                  })}
                >
                  {view.label}
                </Toggle>
              ))}
            </ToggleGroup>
          )}
        </div>
        {children}
      </section>

      {isCompact && selectedId ? (
        <Sheet
          open
          onOpenChange={(open) => {
            if (!open) router.push(clearSelectionHref, { scroll: false });
          }}
        >
          <SheetContent side="bottom" className="max-h-[85dvh] overflow-auto px-4 pb-4">
            <SheetHeader>
              <SheetTitle>积分流水</SheetTitle>
            </SheetHeader>
            {ledger}
          </SheetContent>
        </Sheet>
      ) : (
        <section
          key={selectedId}
          className="flex min-w-0 flex-col gap-3 @min-[700px]:sticky @min-[700px]:top-4 @min-[700px]:max-h-[calc(100dvh-2rem)] @min-[700px]:self-start @min-[700px]:overflow-auto"
        >
          <h2 className="flex min-h-8 items-center font-semibold">积分流水</h2>
          {ledger}
        </section>
      )}
    </div>
  );
}
