import Link from "next/link";
import { TableCell, TableRow } from "@/components/ui/table";
import { requireUserId } from "@/utils/requireUserId";
import { getScoreDirectory, type StudentScore } from "../_utils/data";
import { formatQueryString, studentSearchParamsSchema } from "../_utils/searchParams";
import { Directory, getDirectoryPage } from "./Directory";
import { FilterSelect, formatDate, RecordDetails } from "./Records";

export default async function StudentsSection({ searchParams }: PageProps<"/dashboard/students">) {
  const filters = studentSearchParamsSchema.parse(await searchParams);
  const userId = await requireUserId("/dashboard/students" + formatQueryString(filters));
  const { students, groups } = await getScoreDirectory(userId);

  const members = filters.groupId
    ? students.filter((student) => student.groups.some((group) => group.id === filters.groupId))
    : students;
  const { rows, pagination } = getDirectoryPage(members, filters);

  return (
    <Directory
      kind="students"
      filters={filters}
      pagination={pagination}
      hasRecords={students.length > 0}
      membershipFilter={
        <FilterSelect name="groupId" value={filters.groupId} label="全部小组" options={groups} />
      }
    >
      {rows.map((student) => (
        <StudentRow key={student.id} student={student} />
      ))}
    </Directory>
  );
}

function StudentRow({ student }: { student: StudentScore }) {
  const groupNames = student.groups.map((group) => group.name).join("、");
  const historyHref = "/dashboard/transactions" + formatQueryString({ studentId: student.id });

  return (
    <TableRow>
      <TableCell>
        <RecordDetails title={student.name} record={student}>
          <p>
            累计 {student.score} 分 · {student.transactionCount} 笔流水
          </p>
          <Link href={historyHref} className="underline">
            查看全部流水
          </Link>
          <p>所属小组 · {groupNames || "无"}</p>
        </RecordDetails>
      </TableCell>
      <TableCell className="truncate">{groupNames || "—"}</TableCell>
      <TableCell className="hidden text-right @md:table-cell">{student.transactionCount}</TableCell>
      <TableCell className="hidden @2xl:table-cell">{formatDate(student.createdAt)}</TableCell>
      <TableCell className="text-right">{student.score}</TableCell>
    </TableRow>
  );
}
