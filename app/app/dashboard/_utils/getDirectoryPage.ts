import { getPagination } from "./pagination";
import type { DirectoryFilters } from "./searchParams";
import type { ScoreEntry } from "./memberScores";

// The default order from the score query is descending by total score.
export function getDirectoryPage<Entry extends ScoreEntry>(entries: Entry[], filters: DirectoryFilters) {
  const search = filters.q.toLowerCase();
  const matches = entries.filter((entry) => entry.name.toLowerCase().includes(search));

  if (filters.sort === "name") {
    matches.sort((first, second) => first.name.localeCompare(second.name, "zh-CN"));
  }
  if (filters.sort === "new") {
    matches.sort((first, second) => second.createdAt.getTime() - first.createdAt.getTime());
  }

  const pagination = getPagination(matches.length, filters.page);
  const { offset, pageSize } = pagination;
  return { rows: matches.slice(offset, offset + pageSize), pagination };
}
