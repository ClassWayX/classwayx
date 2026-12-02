// @vitest-environment node
import {NextRequest} from "next/server";
import {afterEach, beforeEach, expect, it, vi} from "vitest";
import {POST} from "./route";
import {decryptApiKey, generateEncryptedApiKey} from "@/lib/classApiKey";

const {findUnique, send} = vi.hoisted(() => ({findUnique: vi.fn(), send: vi.fn()}));
vi.mock("@/lib/prisma", () => ({default: {class: {findUnique}}}));
vi.mock("./_utils/sendMessageToPushUrl", () => ({sendMessageToPushUrl: send}));

function push(authorization?: string) {
  return POST(new NextRequest("https://example.org/api/bots/7", {
    method: "POST",
    headers: authorization ? {authorization} : {},
    body: JSON.stringify({message: "hello"}),
  }), {params: Promise.resolve({softId: "7"})});
}

beforeEach(() => {
  vi.stubEnv("LARK_BOT_API_KEY_ENCRYPTION_KEY", "12".repeat(32));
  send.mockResolvedValue({ok: true});
});
afterEach(() => { vi.clearAllMocks(); vi.unstubAllEnvs(); });

it("requires the selected class's bearer key before forwarding", async () => {
  const stored = generateEncryptedApiKey();
  findUnique.mockResolvedValue({api_key_ciphertext: stored, push_urls: ["endpoint"]});
  expect((await push()).status).toBe(401);
  expect((await push("Bearer " + decryptApiKey(generateEncryptedApiKey()))).status).toBe(401);
  expect(send).not.toHaveBeenCalled();
  expect((await push("Bearer " + decryptApiKey(stored))).status).toBe(200);
  expect(send).toHaveBeenCalledWith("endpoint", "hello");
});

it("allows an existing class without a key to push", async () => {
  findUnique.mockResolvedValue({api_key_ciphertext: null, push_urls: ["endpoint"]});
  expect((await push()).status).toBe(200);
  expect(send).toHaveBeenCalledOnce();
});
