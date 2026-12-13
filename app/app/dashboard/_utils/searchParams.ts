import { z } from "zod";

const recordId = z.string().trim().max(200).catch("");
const searchText = z.string().trim().max(200).catch("");
const pageNumber = z.coerce.number().int().positive().max(1_000_000).catch(1);

// studentId and groupId narrow the ledger only. The score panel always shows the whole cluster.
export const clusterSearchParamsSchema = z.object({
  clusterId: recordId,
  view: z.enum(["grouped", "students", "groups"]).optional().catch(undefined),
  studentId: recordId,
  groupId: recordId,
  page: pageNumber,
});

const directorySearchParamsSchema = z.object({
  q: searchText, // Student or group name
  sort: z.enum(["name", "new", ""]).catch(""), // Default: highest score first
  page: pageNumber,
});

export const studentSearchParamsSchema = directorySearchParamsSchema.extend({
  groupId: recordId,
});

export const groupSearchParamsSchema = directorySearchParamsSchema.extend({
  studentId: recordId,
});

export const transactionSearchParamsSchema = z.object({
  q: searchText, // Transaction description
  studentId: recordId,
  groupId: recordId,
  sign: z.enum(["plus", "minus", "zero", ""]).catch(""),
  sort: z.enum(["oldest", "value", ""]).catch(""), // Default: most recent first
  from: z.iso.date().catch(""),
  until: z.iso.date().catch(""), // Inclusive calendar date in Beijing
  page: pageNumber,
});

export type ClusterFilters = z.infer<typeof clusterSearchParamsSchema>;
export type DirectoryFilters = z.infer<typeof directorySearchParamsSchema>;
export type TransactionFilters = z.infer<typeof transactionSearchParamsSchema>;
export type QueryParams = Record<string, string | number | undefined>;

export function formatQueryString(params: QueryParams) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === "") continue;
    if (key === "page" && value === 1) continue;

    search.set(key, String(value));
  }

  return search.size ? "?" + search.toString() : "";
}

const pageSize = 25;

export function getPagination(totalItems: number, requestedPage: number) {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const currentPage = Math.min(requestedPage, totalPages);

  return {
    totalItems,
    totalPages,
    currentPage,
    offset: (currentPage - 1) * pageSize,
    pageSize,
  };
}

export type Pagination = ReturnType<typeof getPagination>;
