import { directorySearchParamsSchema, recordId } from "../../_utils/searchParams";

export const groupSearchParamsSchema = directorySearchParamsSchema.extend({
  studentId: recordId,
});
