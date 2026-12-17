import Link from "next/link";
import { TableCell, TableRow } from "@/components/ui/table";
import { RecordDetails } from "../../_components/RecordDetails";
import { formatDate } from "../../_utils/formatDate";
import type { StudentScore } from "../../_utils/memberScores";
import { formatQueryString } from "../../_utils/searchParams";

export function StudentRow({ student }: { student: StudentScore }) {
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
