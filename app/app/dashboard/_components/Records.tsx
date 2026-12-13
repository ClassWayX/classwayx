import Link from "next/link";
import Form from "next/form";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Empty, EmptyHeader, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { formatQueryString, type QueryParams, type Pagination } from "../_utils/searchParams";

const dateOptions: Intl.DateTimeFormatOptions = {
  timeZone: "Asia/Shanghai",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
};
const dateFormatter = new Intl.DateTimeFormat("zh-CN", dateOptions);
const dateTimeFormatter = new Intl.DateTimeFormat("zh-CN", {
  ...dateOptions,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

export const formatDate = dateFormatter.format;
export const formatDateTime = dateTimeFormatter.format;

export function EmptyRecords({ title, hint }: { title: string; hint?: string }) {
  return (
    <Empty className="border">
      <EmptyHeader>
        <EmptyTitle>{title}</EmptyTitle>
        {hint && <EmptyDescription>{hint}</EmptyDescription>}
      </EmptyHeader>
    </Empty>
  );
}

type FilterFormProps = {
  filters: QueryParams & { q: string };
  placeholder: string;
  children: React.ReactNode;
};

export function FilterForm({ filters, placeholder, children }: FilterFormProps) {
  return (
    <Form action="" key={formatQueryString(filters)}>
      <FieldGroup className="flex-row flex-wrap items-end gap-2">
        <Field className="max-w-xs min-w-36 flex-1">
          <Input
            name="q"
            aria-label={placeholder}
            placeholder={placeholder}
            type="search"
            maxLength={200}
            defaultValue={filters.q}
          />
        </Field>
        {children}
        <Button type="submit">
          <Search data-icon="inline-start" />
          查询
        </Button>
        <Link href="?" className={buttonVariants({ variant: "ghost" })}>
          重置
        </Link>
      </FieldGroup>
    </Form>
  );
}

type FilterSelectProps = {
  name: string;
  value: string;
  label: string;
  options: { id: string; name: string }[];
};

export function FilterSelect({ name, value, label, options }: FilterSelectProps) {
  const nameCounts = new Map<string, number>();
  for (const option of options) {
    nameCounts.set(option.name, (nameCounts.get(option.name) ?? 0) + 1);
  }

  return (
    <Field className="w-auto max-w-full">
      <NativeSelect name={name} aria-label={label} defaultValue={value} className="max-w-48">
        <NativeSelectOption value="">{label}</NativeSelectOption>
        {options.map((option) => {
          const duplicateName = (nameCounts.get(option.name) ?? 0) > 1;
          return (
            <NativeSelectOption key={option.id} value={option.id}>
              {option.name}
              {duplicateName && " · " + option.id.slice(-6)}
            </NativeSelectOption>
          );
        })}
      </NativeSelect>
    </Field>
  );
}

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

type RecordDetailsProps = {
  title: string;
  record: { id: string; createdAt: Date };
  children: React.ReactNode;
};

export function RecordDetails({ title, record, children }: RecordDetailsProps) {
  return (
    <Sheet>
      <SheetTrigger className="block max-w-full truncate text-left font-medium underline-offset-4 hover:underline">
        {title}
      </SheetTrigger>
      <SheetContent className="overflow-auto">
        <SheetHeader>
          <SheetTitle className="pr-6 wrap-anywhere">{title}</SheetTitle>
        </SheetHeader>
        <div className="flex flex-col gap-3 px-4 pb-4 wrap-anywhere">
          {children}
          <p className="text-muted-foreground">
            创建于 {formatDateTime(record.createdAt)}
            <br />
            ID {record.id}
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}
