// @vitest-environment node
import {afterEach, expect, it, vi} from "vitest";
import {readClassApiKey} from "./readClassApiKey";
import {generateEncryptedApiKey, decryptApiKey} from "@/lib/classApiKey";

const {findUnique} = vi.hoisted(() => ({findUnique: vi.fn()}));
vi.mock("@/lib/prisma", () => ({default: {class: {findUnique}}}));
vi.mock("@/utils/requireUserId", () => ({requireUserId: async () => "owner"}));
afterEach(() => vi.unstubAllEnvs());

it("reads the original key only for an active class owned by the caller", async () => {
  vi.stubEnv("LARK_BOT_API_KEY_ENCRYPTION_KEY", "ab".repeat(32));
  const stored = generateEncryptedApiKey();
  findUnique.mockResolvedValueOnce({api_key_ciphertext: stored}).mockResolvedValueOnce(null);
  await expect(readClassApiKey(7)).resolves.toBe(decryptApiKey(stored));
  expect(findUnique).toHaveBeenCalledWith({
    where: {class_id: 7, created_by_user_id: "owner", deleted_at: null},
    select: {api_key_ciphertext: true},
  });
  await expect(readClassApiKey(8)).rejects.toThrow();
});
