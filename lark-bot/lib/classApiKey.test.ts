// @vitest-environment node
import {afterEach, beforeEach, expect, it, vi} from "vitest";
import {acceptsApiKey, decryptApiKey, generateEncryptedApiKey} from "./classApiKey";

const envName = "LARK_BOT_API_KEY_ENCRYPTION_KEY";
beforeEach(() => { vi.stubEnv(envName, "ab".repeat(32)); });
afterEach(() => { vi.unstubAllEnvs(); });

it("generates distinct keys and recovers the same key on repeated reads", () => {
  const stored = generateEncryptedApiKey();
  const key = decryptApiKey(stored);
  expect(key).toMatch(/^[A-Za-z0-9_-]{43}$/);
  expect(decryptApiKey(stored)).toBe(key);
  expect(decryptApiKey(generateEncryptedApiKey())).not.toBe(key);
});

it("accepts the matching bearer credential regardless of scheme casing", () => {
  const stored = generateEncryptedApiKey();
  const key = decryptApiKey(stored);
  expect(acceptsApiKey(stored, "Bearer " + key)).toBe(true);
  expect(acceptsApiKey(stored, "bearer " + key)).toBe(true);
  expect(acceptsApiKey(generateEncryptedApiKey(), "Bearer " + key)).toBe(false);
});

it.each([null, "", "Bearer", "Bearer short", "Basic " + "A".repeat(43), "Bearer " + "!".repeat(43)])(
  "rejects an absent or malformed credential (%s)", header => {
    expect(acceptsApiKey(generateEncryptedApiKey(), header)).toBe(false);
  },
);

it.each([undefined, "ab".repeat(31), "zz".repeat(32)])("rejects invalid encryption configuration (%s)", value => {
  const stored = generateEncryptedApiKey();
  vi.stubEnv(envName, value);
  expect(generateEncryptedApiKey).toThrow(envName);
  expect(() => decryptApiKey(stored)).toThrow(envName);
});

it("rejects a different encryption key", () => {
  const stored = generateEncryptedApiKey();
  vi.stubEnv(envName, "cd".repeat(32));
  expect(() => decryptApiKey(stored)).toThrow();
});

it("detects modified ciphertext", () => {
  const bytes = Buffer.from(generateEncryptedApiKey(), "base64");
  bytes[bytes.length - 1] ^= 1;
  expect(() => decryptApiKey(bytes.toString("base64"))).toThrow();
});
