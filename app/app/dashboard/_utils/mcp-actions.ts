"use server";

import { z } from "zod";
import { requireUserId } from "@/utils/requireUserId";
import { generateKey, listKeys } from "@/lib/mcp/keys";

export async function listDashboardKeys() {
  return listKeys(await requireUserId("/dashboard"));
}

export async function createDashboardKey(scope: "READ" | "READ_WRITE") {
  const userId = await requireUserId("/dashboard");
  return generateKey(userId, z.enum(["READ", "READ_WRITE"]).parse(scope));
}
