import { requireUserId } from "@/utils/requireUserId";
import { Directory } from "../../_components/Directory";
import { FilterSelect } from "../../_components/FilterForm";
import { getDirectoryPage } from "../../_utils/getDirectoryPage";
import { getScoreDirectory } from "../../_utils/memberScores";
import { formatQueryString } from "../../_utils/searchParams";
import { StudentRow } from "./StudentRow";
import type { StudentFilters } from "../_utils/searchParams";

export async function StudentsPageContent({ validatedUserId, filters }: {
  validatedUserId: string | null;
  filters: StudentFilters;
}) {
  const userId = validatedUserId ?? await requireUserId("/dashboard/students" + formatQueryString(filters));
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
