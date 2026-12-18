import Link from "next/link";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatQueryString, type QueryParams } from "../_utils/searchParams";
import type { TransactionPage } from "../_utils/findTransactionPage";
import { formatDateTime } from "../_utils/formatDate";
import { ContentTransition } from "./ContentTransition";
import { EmptyRecords } from "./EmptyRecords";
import { PageLinks } from "./PageLinks";
import { RecordDetails } from "./RecordDetails";

type TransactionTableProps = {
  ledger: TransactionPage;
  filters: QueryParams;
};

export function TransactionTable({ ledger, filters }: TransactionTableProps) {
  const { transactions, pagination, totalScore } = ledger;
  const hasResults = transactions.length > 0;

  return (
    <ContentTransition
      changeKey={formatQueryString({ ...filters, page: pagination.currentPage })}
      id={hasResults ? "results" : undefined}
      className={hasResults ? "@container flex flex-col gap-3 scroll-mt-28" : "flex min-w-0 flex-1 flex-col"}
    >
      {hasResults ? (
        <>
          <p className="text-xs text-muted-foreground">
            {pagination.totalItems} 笔流水 · 合计 {signedScore(totalScore)} 分
          </p>
          <Table className="table-fixed tabular-nums">
            <TableHeader>
              <TableRow>
                <TableHead className="w-24 @lg:w-44">发生时间</TableHead>
                <TableHead className="@lg:w-32">
                  学生<span className="@lg:hidden"> / 说明</span>
                </TableHead>
                <TableHead className="hidden @lg:table-cell">说明</TableHead>
                <TableHead className="w-24 text-right">积分</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((transaction) => (
                <TransactionRow key={transaction.id} transaction={transaction} />
              ))}
            </TableBody>
          </Table>
          <PageLinks filters={filters} pagination={pagination} />
        </>
      ) : (
        <EmptyRecords title="暂无符合条件的流水" />
      )}
    </ContentTransition>
  );
}

function signedScore(value: number) {
  return value > 0 ? "+" + value : String(value);
}

type TransactionRowProps = {
  transaction: TransactionPage["transactions"][number];
};

function TransactionRow({ transaction }: TransactionRowProps) {
  const { student, description, time, value } = transaction;
  const studentHistory = "/dashboard/transactions" + formatQueryString({ studentId: student.id });

  return (
    <TableRow>
      <TableCell className="whitespace-normal text-muted-foreground">{formatDateTime(time)}</TableCell>
      <TableCell>
        <RecordDetails title={student.name} record={transaction}>
          <p>
            {formatDateTime(time)} · {signedScore(value)} 分
          </p>
          <p className="whitespace-pre-wrap">{description || "无说明"}</p>
          <Link href={studentHistory} className="underline">
            全部个人流水
          </Link>
        </RecordDetails>
        <p className="line-clamp-2 wrap-anywhere whitespace-normal text-muted-foreground @lg:hidden">
          {description || "—"}
        </p>
      </TableCell>
      <TableCell className="hidden @lg:table-cell">
        <p className="line-clamp-2 wrap-anywhere whitespace-normal">{description || "—"}</p>
      </TableCell>
      <TableCell className="text-right font-medium">{signedScore(value)}</TableCell>
    </TableRow>
  );
}
