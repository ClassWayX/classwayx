import type { z } from "zod";
import { directorySearchParamsSchema, recordId } from "../../_utils/searchParams";

export const groupSearchParamsSchema = directorySearchParamsSchema.extend({
  studentId: recordId,
});

export type GroupFilters = z.infer<typeof groupSearchParamsSchema>;
