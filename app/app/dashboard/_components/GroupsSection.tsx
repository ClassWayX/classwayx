import Link from "next/link";
import { TableCell, TableRow } from "@/components/ui/table";
import { requireUserId } from "@/utils/requireUserId";
import { getScoreDirectory, type GroupScore } from "../_utils/data";
import { groupSearchParamsSchema, formatQueryString } from "../_utils/searchParams";
import { Directory, getDirectoryPage } from "./Directory";
import { FilterSelect, formatDate, RecordDetails } from "./Records";

export default async function GroupsSection({ searchParams }: PageProps<"/dashboard/groups">) {
  const filters = groupSearchParamsSchema.parse(await searchParams);
  const userId = await requireUserId("/dashboard/groups" + formatQueryString(filters));
  const { students, groups } = await getScoreDirectory(userId);

  const matchingGroups = filters.studentId
    ? groups.filter((group) => group.students.some((student) => student.id === filters.studentId))
    : groups;
  const { rows, pagination } = getDirectoryPage(matchingGroups, filters);

  return (
    <Directory
      kind="groups"
      filters={filters}
      pagination={pagination}
      hasRecords={groups.length > 0}
      membershipFilter={
        <FilterSelect name="studentId" value={filters.studentId} label="全部学生" options={students} />
      }
    >
      {rows.map((group) => (
        <GroupRow key={group.id} group={group} />
      ))}
    </Directory>
  );
}

function GroupRow({ group }: { group: GroupScore }) {
  const averageScore = group.average?.toFixed(2) ?? "—";
  const historyHref = "/dashboard/transactions" + formatQueryString({ groupId: group.id });

  return (
    <TableRow>
      <TableCell>
        <RecordDetails title={group.name} record={group}>
          <p>
            累计 {group.score} 分 · 人均 {averageScore}
          </p>
          <Link href={historyHref} className="underline">
            查看全部流水
          </Link>
          <h3>成员 · {group.students.length} 人</h3>
          {group.students.map((student) => (
            <Link
              key={student.id}
              className="flex justify-between gap-2 hover:underline"
              href={"/dashboard/transactions" + formatQueryString({ studentId: student.id })}
            >
              {student.name}
              <span>{student.score}</span>
            </Link>
          ))}
        </RecordDetails>
      </TableCell>
      <TableCell>{group.students.length} 人</TableCell>
      <TableCell className="hidden text-right @md:table-cell">{averageScore}</TableCell>
      <TableCell className="hidden @2xl:table-cell">{formatDate(group.createdAt)}</TableCell>
      <TableCell className="text-right">{group.score}</TableCell>
    </TableRow>
  );
}
