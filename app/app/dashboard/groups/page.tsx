import { requireUserId } from "@/utils/requireUserId";
import { Directory } from "../_components/Directory";
import { FilterSelect } from "../_components/FilterForm";
import { getDirectoryPage } from "../_utils/getDirectoryPage";
import { getScoreDirectory } from "../_utils/memberScores";
import { formatQueryString } from "../_utils/searchParams";
import { GroupRow } from "./_components/GroupRow";
import { groupSearchParamsSchema } from "./_utils/searchParams";

export default async function GroupsPage({ searchParams }: PageProps<"/dashboard/groups">) {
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
