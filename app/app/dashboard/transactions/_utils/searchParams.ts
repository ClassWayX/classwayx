import { z } from "zod";
import { recordId, searchText, pageNumber, transactionSort } from "../../_utils/searchParams";

export const transactionSearchParamsSchema = z.object({
  q: searchText, // Transaction description
  studentId: recordId,
  groupId: recordId,
  sign: z.enum(["plus", "minus", "zero", ""]).catch(""),
  sort: transactionSort, // Default: most recent first
  from: z.iso.date().catch(""),
  until: z.iso.date().catch(""), // Inclusive calendar date in Beijing
  page: pageNumber,
});

export type TransactionFilters = z.infer<typeof transactionSearchParamsSchema>;
