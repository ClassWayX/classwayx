import type { z } from "zod";
import { directorySearchParamsSchema, recordId } from "../../_utils/searchParams";

export const studentSearchParamsSchema = directorySearchParamsSchema.extend({
  groupId: recordId,
});

export type StudentFilters = z.infer<typeof studentSearchParamsSchema>;
