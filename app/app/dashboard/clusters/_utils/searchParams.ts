import { z } from "zod";
import { recordId, pageNumber } from "../../_utils/searchParams";

// studentId and groupId narrow the ledger only. The score panel always shows the whole cluster.
export const clusterSearchParamsSchema = z.object({
  clusterId: recordId,
  view: z.enum(["grouped", "students", "groups"]).optional().catch(undefined),
  studentId: recordId,
  groupId: recordId,
  page: pageNumber,
});

export type ClusterFilters = z.infer<typeof clusterSearchParamsSchema>;
