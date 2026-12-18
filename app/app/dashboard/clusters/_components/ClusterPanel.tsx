"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ContentTransition } from "../../_components/ContentTransition";
import { ScoreViewSwitcher, type ScoreViewSwitcherProps } from "./ScoreViewSwitcher";

type ClusterPanelProps = ScoreViewSwitcherProps & {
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

  return (
    <div ref={panel} className="grid gap-6 @min-[700px]:min-h-0 @min-[700px]:flex-1 @min-[700px]:grid-cols-[1.2fr_1fr] @min-[700px]:grid-rows-1">
      <motion.section layoutScroll className="flex min-w-0 flex-col gap-3 @min-[700px]:overflow-auto">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold">积分统计</h2>
          <ScoreViewSwitcher views={views} currentView={currentView} />
        </div>
        {children}
      </motion.section>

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
        <ContentTransition changeKey={selectedId ?? null} className="flex min-h-0 min-w-0 flex-col">
          <section
            key={selectedId}
            className="flex min-w-0 flex-col gap-3 @min-[700px]:min-h-0 @min-[700px]:flex-1 @min-[700px]:overflow-auto"
          >
            <h2 className="flex min-h-8 items-center font-semibold">积分流水</h2>
            {ledger}
          </section>
        </ContentTransition>
      )}
    </div>
  );
}
