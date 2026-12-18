import type { TransactionPage } from "@/app/dashboard/_utils/findTransactionPage";
import type { GroupScore, StudentScore } from "@/app/dashboard/_utils/memberScores";
import { getPagination } from "@/app/dashboard/_utils/pagination";
import { formatQueryString } from "@/app/dashboard/_utils/searchParams";
import type { ClusterDashboard } from "@/app/dashboard/clusters/_utils/getClusterDashboard";
import { availableViews } from "@/app/dashboard/clusters/_utils/scoreViews";

const createdAt = new Date("2026-09-01T00:00:00Z");
const group = {
  id: "group-1",
  name: "第一小组",
};

export const students: StudentScore[] = [
  {
    id: "student-1",
    kind: "student",
    name: "张三",
    createdAt,
    groups: [group],
    score: 8,
    transactionCount: 1,
  },
  {
    id: "student-2",
    kind: "student",
    name: "李四",
    createdAt,
    groups: [],
    score: 2,
    transactionCount: 1,
  },
  {
    id: "student-3",
    kind: "student",
    name: "王五",
    createdAt,
    groups: [group],
    score: -3,
    transactionCount: 1,
  },
];

export const groups: GroupScore[] = [
  {
    ...group,
    kind: "group",
    createdAt,
    students: [students[0], students[2]],
    score: 5,
    average: 2.5,
  },
  {
    id: "group-2",
    kind: "group",
    name: "第二小组",
    createdAt,
    students: [],
    score: 0,
    average: null,
  },
];

const descriptions = ["课堂表现优秀", "主动回答问题", "作业未完成"];

export const ledger: TransactionPage = {
  transactions: students.map((student, index) => ({
    id: "transaction-" + (index + 1),
    student: {
      id: student.id,
      name: student.name,
    },
    time: new Date("2026-12-18T02:00:00Z"),
    createdAt: new Date("2026-12-18T02:00:00Z"),
    description: descriptions[index],
    value: student.score,
  })),
  pagination: getPagination(3, 1),
  totalScore: 7,
};

export const clusters = [
  {
    id: "cluster-1",
    name: "2026 学年/高一/一班",
  },
  {
    id: "cluster-2",
    name: "2026 学年/高一/二班",
  },
  {
    id: "cluster-3",
    name: "全班日常积分",
  },
];

export const dashboard: ClusterDashboard = {
  cluster: {
    ...clusters[0],
    startTime: createdAt,
    endTime: null,
  },
  students,
  groups,
  directStudents: [students[1]],
  totalScore: 7,
  transactionCount: 3,
  ledger,
};

export const views = availableViews(dashboard).map((view) => ({
  ...view,
  href: formatQueryString({
    clusterId: dashboard.cluster.id,
    view: view.id,
  }),
}));
