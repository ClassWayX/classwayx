import { z } from "zod";

export const recordId = z.string().trim().max(200).catch("");
export const searchText = z.string().trim().max(200).catch("");
export const pageNumber = z.coerce.number().int().positive().max(1_000_000).catch(1);

export const directorySearchParamsSchema = z.object({
  q: searchText, // Student or group name
  sort: z.enum(["name", "new", ""]).catch(""), // Default: highest score first
  page: pageNumber,
});

export type DirectoryFilters = z.infer<typeof directorySearchParamsSchema>;

export const transactionSort = z.enum(["oldest", "value", ""]).catch("");
export type TransactionSort = z.infer<typeof transactionSort>;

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
