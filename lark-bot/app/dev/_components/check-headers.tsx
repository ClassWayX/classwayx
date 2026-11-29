'use client'

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {Button} from "@/components/ui/button";
import {useState} from "react";

export default function CheckHeaders({ headerEntries }: {
  headerEntries: [name: string, value: string][];
}) {
  const [isTableExpanded, setIsTableExpanded] = useState(false);

  return <>
    <Button onClick={() => setIsTableExpanded(!isTableExpanded)}>
      {isTableExpanded ? "隐藏请求头表格" : "显示请求头表格"}
    </Button>

    { isTableExpanded &&
      <Table aria-label="请求头" className="table-fixed font-mono text-sm">
        <TableHeader>
          <TableRow>
            <TableHead scope="col" className="w-1/3 font-bold">Key</TableHead>
            <TableHead scope="col" className={"font-bold"}>Value</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {headerEntries.map(([name, value]) => (
            <TableRow key={name}>
              <TableCell className="align-top whitespace-normal wrap-anywhere">{name}</TableCell>
              <TableCell className="align-top whitespace-pre-wrap wrap-anywhere">{value}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    }
  </>
}
