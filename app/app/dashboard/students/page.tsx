import { requireUserId } from "@/utils/requireUserId";
import { Directory } from "../_components/Directory";
import { FilterSelect } from "../_components/FilterForm";
import { getDirectoryPage } from "../_utils/getDirectoryPage";
import { getScoreDirectory } from "../_utils/memberScores";
import { formatQueryString } from "../_utils/searchParams";
import { StudentRow } from "./_components/StudentRow";
import { studentSearchParamsSchema } from "./_utils/searchParams";

export default async function StudentsPage({ searchParams }: PageProps<"/dashboard/students">) {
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
