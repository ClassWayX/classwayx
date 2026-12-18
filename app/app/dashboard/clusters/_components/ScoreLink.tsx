import Link from "next/link";
import { cn } from "@/lib/utils";
import type { ScoreEntry } from "../../_utils/memberScores";
import { formatQueryString } from "../../_utils/searchParams";
import type { ClusterDashboard } from "../_utils/getClusterDashboard";
import { selectionParams } from "../_utils/scoreViews";

export type ScoreViewProps = {
  dashboard: ClusterDashboard;
  view: string;
};

type ScoreLinkProps = ScoreViewProps & {
  entry: ScoreEntry;
  subtitle?: string;
};

export function ScoreLink({ dashboard, view, entry, subtitle }: ScoreLinkProps) {
  const { cluster, selected } = dashboard;
  const viewParams = { clusterId: cluster.id, view };
  const isSelected = selected?.kind === entry.kind && selected.id === entry.id;
  const isMuted = selected && !isSelected;

  return (
    <Link
      scroll={false}
      prefetch={false}
      href={formatQueryString({ ...viewParams, ...selectionParams(entry) })}
      aria-current={isSelected || undefined}
      title={entry.name}
      className={cn(
        "flex items-center justify-between gap-2 px-3 py-2 transition-[background-color,color,box-shadow] duration-150 hover:bg-muted motion-reduce:transition-colors",
        entry.kind === "group" && "font-semibold",
        isMuted && "text-muted-foreground",
        isSelected && "bg-accent font-bold ring-1 ring-foreground ring-inset",
      )}
    >
      <span className="min-w-0 wrap-anywhere">
        {entry.name}
        {subtitle && <span className="block text-xs font-normal text-muted-foreground">{subtitle}</span>}
      </span>
      <span className="tabular-nums">{entry.score}</span>
    </Link>
  );
}
