import { Input } from "@/components/ui/input";
import { Field } from "@/components/ui/field";
import { FilterForm, FilterSelect } from "../../_components/FilterForm";
import type { TransactionFilters } from "../_utils/searchParams";

const scoreSigns = [
  { id: "plus", name: "加分" },
  { id: "minus", name: "扣分" },
  { id: "zero", name: "零分" },
];

const sortOrders = [
  { id: "oldest", name: "最早发生" },
  { id: "value", name: "分值从高到低" },
];

type TransactionFiltersFormProps = {
  filters: TransactionFilters;
  students: { id: string; name: string }[];
  groups: { id: string; name: string }[];
};

export function TransactionFiltersForm({ filters, students, groups }: TransactionFiltersFormProps) {
  return (
    <FilterForm filters={filters} placeholder="搜索流水说明">
      <FilterSelect name="studentId" value={filters.studentId} label="全部学生" options={students} />
      <FilterSelect name="groupId" value={filters.groupId} label="全部小组" options={groups} />
      <FilterSelect name="sign" value={filters.sign} label="全部分值" options={scoreSigns} />
      <FilterSelect name="sort" value={filters.sort} label="最新发生" options={sortOrders} />
      <Field className="w-auto">
        <label htmlFor="from" className="text-xs text-muted-foreground">
          开始日期（北京时间）
        </label>
        <Input id="from" name="from" type="date" defaultValue={filters.from} />
      </Field>
      <Field className="w-auto">
        <label htmlFor="until" className="text-xs text-muted-foreground">
          结束日期（含当天）
        </label>
        <Input id="until" name="until" type="date" defaultValue={filters.until} />
      </Field>
    </FilterForm>
  );
}
