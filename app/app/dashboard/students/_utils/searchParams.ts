import { directorySearchParamsSchema, recordId } from "../../_utils/searchParams";

export const studentSearchParamsSchema = directorySearchParamsSchema.extend({
  groupId: recordId,
});
