import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { DirectoryFilters } from "../_utils/searchParams";
import type { Pagination } from "../_utils/pagination";
import { EmptyRecords } from "./EmptyRecords";
import { FilterForm, FilterSelect } from "./FilterForm";
import { PageLinks } from "./PageLinks";

type DirectoryProps = {
  kind: "students" | "groups";
  filters: DirectoryFilters;
  membershipFilter: React.ReactNode;
  pagination: Pagination;
  hasRecords: boolean;
  children: React.ReactNode;
};

export function Directory({
  kind,
  filters,
  membershipFilter,
  pagination,
  hasRecords,
  children,
}: DirectoryProps) {
  const isStudentDirectory = kind === "students";
  const title = isStudentDirectory ? "学生" : "小组";
  const placeholder = isStudentDirectory ? "搜索学生姓名" : "搜索小组名称";
  const emptyTitle = hasRecords ? "没有匹配的" + title : "暂无" + title;

  return (
    <section id="results" className="@container flex scroll-mt-16 flex-col gap-5">
      <h1 className="text-2xl font-extrabold">{title}</h1>
      <FilterForm filters={filters} placeholder={placeholder}>
        {membershipFilter}
        <FilterSelect
          name="sort"
          value={filters.sort}
          label="积分从高到低"
          options={[
            { id: "name", name: "名称顺序" },
            { id: "new", name: "最新创建" },
          ]}
        />
      </FilterForm>

      {pagination.totalItems === 0 ? (
        <EmptyRecords title={emptyTitle} />
      ) : (
        <>
          <Table className="table-fixed tabular-nums">
            <TableHeader>
              <TableRow>
                <TableHead>{title}</TableHead>
                <TableHead>{isStudentDirectory ? "所属小组" : "成员"}</TableHead>
                <TableHead className="hidden text-right @md:table-cell">
                  {isStudentDirectory ? "流水笔数" : "人均积分"}
                </TableHead>
                <TableHead className="hidden @2xl:table-cell">创建时间</TableHead>
                <TableHead className="w-24 text-right">累计积分</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>{children}</TableBody>
          </Table>
          <PageLinks pagination={pagination} filters={filters} />
        </>
      )}
    </section>
  );
}
