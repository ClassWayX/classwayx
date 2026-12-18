"use client";

import { useId } from "react";
import { useRouter } from "next/navigation";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";
import { motion } from "motion/react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export type ScoreViewSwitcherProps = {
  views: { id: string; label: string; href: string }[];
  currentView: string;
};

export function ScoreViewSwitcher({ views, currentView }: ScoreViewSwitcherProps) {
  const router = useRouter();
  const indicatorId = useId();

  function switchView([viewId]: string[]) {
    const nextView = views.find((view) => view.id === viewId);
    if (nextView) router.push(nextView.href, { scroll: false });
  }

  if (views.length <= 1) return null;

  return (
    <ToggleGroup
      aria-label="积分视图"
      value={[currentView]}
      className="relative isolate flex border"
      onValueChange={switchView}
    >
      {views.map((view) => (
        <Toggle
          key={view.id}
          value={view.id}
          className={cn(
            buttonVariants({
              size: "sm",
              variant: currentView === view.id ? "secondary" : "ghost",
            }),
            "relative",
            currentView === view.id && "bg-transparent hover:bg-transparent",
          )}
        >
          {currentView === view.id && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 bg-secondary transition-colors group-hover/button:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]"
              layoutId={indicatorId}
              transition={{ type: "spring", visualDuration: 0.2, bounce: 0 }}
            />
          )}
          {view.label}
        </Toggle>
      ))}
    </ToggleGroup>
  );
}
