import { formatDateTime } from "../../_utils/formatDate";
import type { ClusterDashboard } from "../_utils/getClusterDashboard";

export function ClusterSummary({ dashboard }: { dashboard: ClusterDashboard }) {
  const { cluster, students, groups, totalScore, transactionCount } = dashboard;
  const range = formatRangeString(cluster.startTime, cluster.endTime);
  return (
    <p className="w-fit text-xs leading-6 text-muted-foreground">
      {range} · {totalScore} 分 · {students.length} 人 · {groups.length} 组 · {transactionCount} 笔流水
    </p>
  );
}

function formatRangeString(startTime: Date | null, endTime: Date | null) {
  const bounds = [];
  if (startTime) bounds.push(formatDateTime(startTime) + " 起");
  if (endTime) bounds.push(formatDateTime(endTime) + " 前");
  return bounds.join(" · ") || "全部时间";
}
