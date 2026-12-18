import { requireUserId } from "@/utils/requireUserId";
import { ContentTransition } from "../_components/ContentTransition";
import { EmptyRecords } from "../_components/EmptyRecords";
import { formatQueryString } from "../_utils/searchParams";
import { ClusterLedger } from "./_components/ClusterLedger";
import { ClusterPanel } from "./_components/ClusterPanel";
import { ClusterPicker } from "./_components/ClusterPicker";
import { ClusterSummary } from "./_components/ClusterSummary";
import { GroupedScores } from "./_components/GroupedScores";
import { GroupScoreList } from "./_components/GroupScoreList";
import { StudentScoreList } from "./_components/StudentScoreList";
import { getClusterDashboard } from "./_utils/getClusterDashboard";
import { availableViews } from "./_utils/scoreViews";
import { clusterSearchParamsSchema } from "./_utils/searchParams";

export default async function ClustersPage({ searchParams }: PageProps<"/dashboard/clusters">) {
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
      <div className="dashboard-page-enter flex flex-col gap-5 pb-4">
        {header}
        <EmptyRecords
          title={clusters.length ? "数据集不可用，请重新选择" : "暂无数据集"}
          hint="可通过 MCP 创建数据集。"
        />
      </div>
    );
  }

  const { cluster, selected } = dashboard;
  const views = availableViews(dashboard);
  const currentView = views.find((view) => view.id === filters.view) ?? views[0];

  // View changes start on page one with no student or group selected.
  const viewLinks = views.map((view) => ({
    ...view,
    href: formatQueryString({ clusterId: cluster.id, view: view.id }),
  }));
  const clearSelectionHref = formatQueryString({ clusterId: cluster.id, view: currentView?.id });

  return (
    <div className="dashboard-page-enter @container flex min-w-0 flex-col gap-4 pb-4 @min-[700px]:min-h-0 @min-[700px]:flex-1">
      {header}
      <ContentTransition changeKey={cluster.id} className="w-fit">
        <ClusterSummary dashboard={dashboard} />
      </ContentTransition>
      {currentView ? (
        <ClusterPanel
          views={viewLinks}
          currentView={currentView.id}
          clearSelectionHref={clearSelectionHref}
          selectedId={selected?.id}
          ledger={<ClusterLedger dashboard={dashboard} view={currentView.id} />}
        >
          <ContentTransition changeKey={clearSelectionHref} className="min-w-0">
            {currentView.id === "students" && <StudentScoreList dashboard={dashboard} view={currentView.id} />}
            {currentView.id === "groups" && <GroupScoreList dashboard={dashboard} view={currentView.id} />}
            {currentView.id === "grouped" && <GroupedScores dashboard={dashboard} view={currentView.id} />}
          </ContentTransition>
        </ClusterPanel>
      ) : (
        <EmptyRecords title="数据集暂无成员" hint="可通过 MCP 加入学生或小组。" />
      )}
    </div>
  );
}
