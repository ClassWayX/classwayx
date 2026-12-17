import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { TransactionTable } from "../../_components/TransactionTable";
import { formatQueryString } from "../../_utils/searchParams";
import type { ClusterDashboard } from "../_utils/getClusterDashboard";
import { selectionParams } from "../_utils/scoreViews";

type ClusterLedgerProps = {
  dashboard: ClusterDashboard;
  view: string;
};

export function ClusterLedger({ dashboard, view }: ClusterLedgerProps) {
  const { cluster, selected, ledger } = dashboard;
  const viewParams = { clusterId: cluster.id, view };
  const clearSelectionHref = formatQueryString(viewParams);

  return (
    <>
      <div className="flex h-8 shrink-0 items-center justify-between gap-2">
        {selected ? (
          <>
            <span className="truncate text-sm" title={selected.name}>
              {selected.name}
            </span>
            <Link
              scroll={false}
              href={clearSelectionHref}
              className={buttonVariants({ size: "sm", variant: "outline" })}
            >
              清除筛选
            </Link>
          </>
        ) : (
          <span className="text-xs text-muted-foreground">点击小组或成员快速筛选</span>
        )}
      </div>
      <TransactionTable ledger={ledger} filters={{ ...viewParams, ...selectionParams(selected) }} />
    </>
  );
}
