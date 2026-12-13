"use server";

import { z } from "zod";
import { requireUserId } from "@/utils/requireUserId";
import { generateKey, listKeys, rotateKey } from "@/lib/mcp/keys";

const returnPath = "/dashboard/mcp-servers";
const keyScope = z.enum(["READ", "READ_WRITE"]);

export async function listDashboardKeys() {
  return listKeys(await requireUserId(returnPath));
}

export async function createDashboardKey(scope: "READ" | "READ_WRITE") {
  const userId = await requireUserId(returnPath);
  return generateKey(userId, keyScope.parse(scope));
}

export async function rotateDashboardKey(scope: "READ" | "READ_WRITE", expectedCreatedAt: Date) {
  const userId = await requireUserId(returnPath);
  return rotateKey(userId, keyScope.parse(scope), z.date().parse(expectedCreatedAt));
}
