import { notFound } from "next/navigation";
import Loading from "@/app/dashboard/loading";
import { ContentTransition } from "@/app/dashboard/_components/ContentTransition";
import { Directory } from "@/app/dashboard/_components/Directory";
import { EmptyRecords } from "@/app/dashboard/_components/EmptyRecords";
import { FilterForm, FilterSelect } from "@/app/dashboard/_components/FilterForm";
import { PageLinks } from "@/app/dashboard/_components/PageLinks";
import { RecordDetails } from "@/app/dashboard/_components/RecordDetails";
import { TransactionTable } from "@/app/dashboard/_components/TransactionTable";
import { getPagination } from "@/app/dashboard/_utils/pagination";
import { directorySearchParamsSchema } from "@/app/dashboard/_utils/searchParams";
import { ClusterLedger } from "@/app/dashboard/clusters/_components/ClusterLedger";
import { ClusterPanel } from "@/app/dashboard/clusters/_components/ClusterPanel";
import { ClusterPicker } from "@/app/dashboard/clusters/_components/ClusterPicker";
import { ClusterSummary } from "@/app/dashboard/clusters/_components/ClusterSummary";
import { GroupedScores } from "@/app/dashboard/clusters/_components/GroupedScores";
import { GroupScoreList } from "@/app/dashboard/clusters/_components/GroupScoreList";
import { ScoreLink } from "@/app/dashboard/clusters/_components/ScoreLink";
import { ScoreViewSwitcher } from "@/app/dashboard/clusters/_components/ScoreViewSwitcher";
import { StudentScoreList } from "@/app/dashboard/clusters/_components/StudentScoreList";
import { GroupRow } from "@/app/dashboard/groups/_components/GroupRow";
import { DataSharePreview } from "@/app/dashboard/share/_components/DataSharePreview";
import { StudentRow } from "@/app/dashboard/students/_components/StudentRow";
import { TransactionFiltersForm } from "@/app/dashboard/transactions/_components/TransactionFiltersForm";
import { transactionSearchParamsSchema } from "@/app/dashboard/transactions/_utils/searchParams";
import { ComponentPreview } from "./_components/ComponentPreview";
import { ClusterPickerTreeExample, DashboardErrorExample, McpServersExample } from "./_components/ClientExamples";
import { clusters, dashboard, groups, ledger, students, views } from "./_utils/dashboardExamples";

export default function Dev() {
  if (process.env.NODE_ENV !== "development") return notFound();

  const filters = directorySearchParamsSchema.parse({});
  const scoreProps = {
    dashboard,
    view: "grouped",
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-bold">Dashboard 组件展示</h1>

      <ComponentPreview name="FilterForm / FilterSelect">
        <FilterForm filters={filters} placeholder="搜索学生姓名">
          <FilterSelect name="groupId" value="" label="全部小组" options={groups} />
        </FilterForm>
      </ComponentPreview>

      <ComponentPreview name="PageLinks">
        <PageLinks pagination={getPagination(60, 2)} filters={{}} />
      </ComponentPreview>

      <ComponentPreview name="RecordDetails">
        <RecordDetails title="张三（点击查看详情）" record={students[0]}>
          <p>累计 {students[0].score} 分 · {students[0].transactionCount} 笔流水</p>
        </RecordDetails>
      </ComponentPreview>

      <ComponentPreview name="Directory / StudentRow">
        <Directory
          kind="students"
          filters={filters}
          pagination={getPagination(students.length, 1)}
          hasRecords
          membershipFilter={<FilterSelect name="groupId" value="" label="全部小组" options={groups} />}
        >
          {students.map((student) => <StudentRow key={student.id} student={student} />)}
        </Directory>
      </ComponentPreview>

      <ComponentPreview name="Directory / GroupRow">
        <Directory
          kind="groups"
          filters={filters}
          pagination={getPagination(groups.length, 1)}
          hasRecords
          membershipFilter={<FilterSelect name="studentId" value="" label="全部学生" options={students} />}
        >
          {groups.map((group) => <GroupRow key={group.id} group={group} />)}
        </Directory>
      </ComponentPreview>

      <ComponentPreview name="TransactionFiltersForm">
        <TransactionFiltersForm
          filters={transactionSearchParamsSchema.parse({})}
          students={students}
          groups={groups}
        />
      </ComponentPreview>

      <ComponentPreview name="TransactionTable">
        <TransactionTable ledger={ledger} filters={{}} />
      </ComponentPreview>

      <ComponentPreview name="ClusterPicker">
        <div>
          <ClusterPicker clusters={clusters} currentName={dashboard.cluster.name} />
        </div>
      </ComponentPreview>

      <ComponentPreview name="ClusterPickerTree / ClusterPickerOption">
        <ClusterPickerTreeExample />
      </ComponentPreview>

      <ComponentPreview name="ClusterSummary">
        <ClusterSummary dashboard={dashboard} />
      </ComponentPreview>

      <ComponentPreview name="ScoreViewSwitcher">
        <div className="w-fit">
          <ScoreViewSwitcher views={views} currentView="grouped" />
        </div>
      </ComponentPreview>

      <ComponentPreview name="ScoreLink">
        <div className="divide-y border text-sm">
          <ScoreLink {...scoreProps} entry={students[0]} subtitle="第一小组" />
          <ScoreLink
            dashboard={{
              ...dashboard,
              selected: groups[0],
            }}
            view="grouped"
            entry={groups[0]}
          />
        </div>
      </ComponentPreview>

      <ComponentPreview name="GroupedScores">
        <GroupedScores {...scoreProps} />
      </ComponentPreview>

      <ComponentPreview name="StudentScoreList">
        <StudentScoreList {...scoreProps} view="students" />
      </ComponentPreview>

      <ComponentPreview name="GroupScoreList">
        <GroupScoreList {...scoreProps} view="groups" />
      </ComponentPreview>

      <ComponentPreview name="ClusterLedger">
        <ClusterLedger {...scoreProps} />
      </ComponentPreview>

      <ComponentPreview name="ClusterPanel">
        <ClusterPanel
          views={views}
          currentView="grouped"
          clearSelectionHref={views[0].href}
          ledger={<ClusterLedger {...scoreProps} />}
        >
          <GroupedScores {...scoreProps} />
        </ClusterPanel>
      </ComponentPreview>

      <ComponentPreview name="McpServersSection">
        <McpServersExample />
      </ComponentPreview>

      <ComponentPreview name="DataShareView">
        <DataSharePreview />
      </ComponentPreview>

      <ComponentPreview name="EmptyRecords">
        <EmptyRecords title="暂无数据集" hint="可通过 MCP 创建数据集。" />
      </ComponentPreview>

      <ComponentPreview name="Loading">
        <Loading />
      </ComponentPreview>

      <ComponentPreview name="DashboardError">
        <DashboardErrorExample />
      </ComponentPreview>

      <ComponentPreview name="ContentTransition">
        <ContentTransition changeKey="demo">示例内容</ContentTransition>
      </ComponentPreview>
    </div>
  );
}
