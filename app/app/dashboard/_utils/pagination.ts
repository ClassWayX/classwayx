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
