import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { formatQueryString, type QueryParams } from "../_utils/searchParams";
import type { Pagination } from "../_utils/pagination";

type PageLinksProps = {
  pagination: Pagination;
  filters: QueryParams;
};

export function PageLinks({ pagination, filters }: PageLinksProps) {
  const { totalItems, currentPage, totalPages } = pagination;
  const linkStyle = buttonVariants({ variant: "outline", size: "icon-sm" });

  function pageHref(page: number) {
    const query = formatQueryString({ ...filters, page });
    return (query || "?") + "#results";
  }

  return (
    <nav aria-label="分页" className="flex items-center justify-end gap-2 text-xs text-muted-foreground">
      <span className="mr-auto">共 {totalItems} 条</span>
      {currentPage > 1 && (
        <Link href={pageHref(currentPage - 1)} aria-label="上一页" className={linkStyle}>
          <ChevronLeft />
        </Link>
      )}
      {currentPage} / {totalPages}
      {currentPage < totalPages && (
        <Link href={pageHref(currentPage + 1)} aria-label="下一页" className={linkStyle}>
          <ChevronRight />
        </Link>
      )}
    </nav>
  );
}
