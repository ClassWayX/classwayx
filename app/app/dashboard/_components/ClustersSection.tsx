import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { requireUserId } from "@/utils/requireUserId";
import { getClusterDashboard, type ClusterDashboard, type ScoreEntry } from "../_utils/data";
import { clusterSearchParamsSchema, formatQueryString } from "../_utils/searchParams";
import { ClusterPanel, ClusterPicker } from "./ClusterPanel";
import { EmptyRecords, formatDateTime } from "./Records";
import { TransactionTable } from "./TransactionTable";

function formatRangeString(startTime: Date | null, endTime: Date | null) {
  const bounds = [];
  if (startTime) bounds.push(formatDateTime(startTime) + " 起");
  if (endTime) bounds.push(formatDateTime(endTime) + " 前");
  return bounds.join(" · ") || "全部时间";
}

function availableViews({ groups, directStudents }: ClusterDashboard) {
  const hasGroups = groups.length > 0;
  const hasDirectStudents = directStudents.length > 0;
  const views = [];
  if (hasGroups) views.push({ id: "grouped", label: "分组显示" });
  if (hasDirectStudents) views.push({ id: "students", label: "学生列表" });
  if (hasGroups) views.push({ id: "groups", label: "小组列表" });
  return views;
}

function selectionParams(entry?: ScoreEntry) {
  if (entry?.kind === "student") return { studentId: entry.id };
  if (entry?.kind === "group") return { groupId: entry.id };
  return {};
}

export default async function ClustersSection({ searchParams }: PageProps<"/dashboard/clusters">) {
  const filters = clusterSearchParamsSchema.parse(await searchParams);
  const userId = await requireUserId("/dashboard/clusters" + formatQueryString(filters));
  const { clusters, dashboard } = await getClusterDashboard({ userId, filters });

  const header = (
    <header className="flex flex-wrap items-center gap-3">
      <h1 className="text-2xl font-extrabold">数据集</h1>
      {clusters.length > 0 && <ClusterPicker clusters={clusters} currentName={dashboard?.cluster.name} />}
    </header>
  );

  if (!dashboard) {
    return (
      <div className="flex flex-col gap-5">
        {header}
        <EmptyRecords
          title={clusters.length ? "数据集不可用，请重新选择" : "暂无数据集"}
          hint="可通过 MCP 创建数据集。"
        />
      </div>
    );
  }

  const { cluster, students, groups, totalScore, transactionCount, selected } = dashboard;
  const range = formatRangeString(cluster.startTime, cluster.endTime);
  const views = availableViews(dashboard);
  const currentView = views.find((view) => view.id === filters.view) ?? views[0];

  // View changes start on page one with no student or group selected.
  const viewLinks = views.map((view) => ({
    ...view,
    href: formatQueryString({ clusterId: cluster.id, view: view.id }),
  }));
  const clearSelectionHref = formatQueryString({ clusterId: cluster.id, view: currentView?.id });

  return (
    <div className="@container flex min-w-0 flex-col gap-4">
      {header}
      <p className="w-fit text-xs leading-6 text-muted-foreground">
        {range} · {totalScore} 分 · {students.length} 人 · {groups.length} 组 · {transactionCount} 笔流水
      </p>
      {currentView ? (
        <ClusterPanel
          views={viewLinks}
          currentView={currentView.id}
          clearSelectionHref={clearSelectionHref}
          selectedId={selected?.id}
          ledger={<ClusterLedger dashboard={dashboard} view={currentView.id} />}
        >
          <ClusterScores dashboard={dashboard} view={currentView.id} />
        </ClusterPanel>
      ) : (
        <EmptyRecords title="数据集暂无成员" hint="可通过 MCP 加入学生或小组。" />
      )}
    </div>
  );
}

type ClusterViewProps = {
  dashboard: ClusterDashboard;
  view: string;
};

function ClusterScores({ dashboard, view }: ClusterViewProps) {
  const { cluster, selected, groups, students, directStudents } = dashboard;
  const viewParams = { clusterId: cluster.id, view };

  function renderScoreLink(entry: ScoreEntry, subtitle?: string) {
    const isSelected = selected?.kind === entry.kind && selected.id === entry.id;
    const isMuted = selected && !isSelected;

    return (
      <Link
        key={entry.kind + entry.id}
        scroll={false}
        prefetch={false}
        href={formatQueryString({ ...viewParams, ...selectionParams(entry) })}
        aria-current={isSelected || undefined}
        title={entry.name}
        className={cn(
          "flex items-center justify-between gap-2 px-3 py-2 hover:bg-muted",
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

  if (view === "students") {
    return (
      <div className="divide-y border text-sm">
        {students.map((student) => renderScoreLink(student, student.groups[0]?.name ?? "直属学生"))}
      </div>
    );
  }

  if (view === "groups") {
    return (
      <div className="divide-y border text-sm">
        {groups.map((group) => {
          const average = group.average?.toFixed(2) ?? "—";
          return renderScoreLink(group, group.students.length + " 人 · 人均 " + average);
        })}
      </div>
    );
  }

  return (
    <div className="grid items-start gap-3 @min-[1100px]:grid-cols-2">
      {groups.map((group) => (
        <div key={group.id} className="min-w-0 border text-sm">
          {renderScoreLink(group)}
          <div className="border-t">
            {group.students.map((student) => renderScoreLink(student))}
            {!group.students.length && <p className="p-3 text-xs text-muted-foreground">暂无组员</p>}
          </div>
        </div>
      ))}
      {directStudents.map((student) => (
        <div key={student.id} className="min-w-0 border text-sm">
          {renderScoreLink(student)}
        </div>
      ))}
    </div>
  );
}

function ClusterLedger({ dashboard, view }: ClusterViewProps) {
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
