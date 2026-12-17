import Link from "next/link";
import Form from "next/form";
import { Search } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select";
import { formatQueryString, type QueryParams } from "../_utils/searchParams";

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
