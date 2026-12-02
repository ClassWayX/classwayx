// @vitest-environment node
import {afterEach, expect, it, vi} from "vitest";
import {onSubmit} from "./onSubmit";
import {decryptApiKey} from "@/lib/classApiKey";

const {create} = vi.hoisted(() => ({create: vi.fn()}));
vi.mock("@/lib/prisma", () => ({default: {class: {create}}}));
vi.mock("@/utils/requireUserId", () => ({requireUserId: async () => "owner"}));
afterEach(() => vi.unstubAllEnvs());

it.each([false, true])("persists the chosen key setting (%s) with the class", async generateApiKey => {
  vi.stubEnv("LARK_BOT_API_KEY_ENCRYPTION_KEY", generateApiKey ? "ab".repeat(32) : "");
  await onSubmit({classSoftId: 7, className: "示例", pushUrls: [{url: "https://example.org"}], generateApiKey});
  const [{data}] = create.mock.lastCall!;
  expect(data.created_by_user_id).toBe("owner");
  if (generateApiKey) expect(decryptApiKey(data.api_key_ciphertext)).toMatch(/^[\w-]{43}$/);
  else expect(data.api_key_ciphertext).toBeNull();
});
