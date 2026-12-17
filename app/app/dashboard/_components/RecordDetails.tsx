import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { formatDateTime } from "../_utils/formatDate";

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
