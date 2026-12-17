"use client";

import { useRouter } from "next/navigation";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Toggle } from "@base-ui/react/toggle";
import { buttonVariants } from "@/components/ui/button";

export type ScoreViewSwitcherProps = {
  views: { id: string; label: string; href: string }[];
  currentView: string;
};

export function ScoreViewSwitcher({ views, currentView }: ScoreViewSwitcherProps) {
  const router = useRouter();

  function switchView([viewId]: string[]) {
    const nextView = views.find((view) => view.id === viewId);
    if (nextView) router.push(nextView.href, { scroll: false });
  }

  if (views.length <= 1) return null;

  return (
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
  );
}
