import type { ScoreEntry } from "../../_utils/memberScores";
import type { ClusterDashboard } from "./getClusterDashboard";

export function availableViews({ groups, directStudents }: ClusterDashboard) {
  const hasGroups = groups.length > 0;
  const hasDirectStudents = directStudents.length > 0;
  const views = [];
  if (hasGroups) views.push({ id: "grouped", label: "分组显示" });
  if (hasDirectStudents) views.push({ id: "students", label: "学生列表" });
  if (hasGroups) views.push({ id: "groups", label: "小组列表" });
  return views;
}

export function selectionParams(entry?: ScoreEntry) {
  if (entry?.kind === "student") return { studentId: entry.id };
  if (entry?.kind === "group") return { groupId: entry.id };
  return {};
}
