import {createCipheriv, createDecipheriv, randomBytes, timingSafeEqual} from "node:crypto";

function encryptionKey() {
  const value = process.env.LARK_BOT_API_KEY_ENCRYPTION_KEY ?? "";
  if (!/^[0-9a-f]{64}$/i.test(value)) {
    throw new Error("LARK_BOT_API_KEY_ENCRYPTION_KEY must contain 32 hex-encoded bytes");
  }
  return Buffer.from(value, "hex");
}

export function generateEncryptedApiKey() {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const key = randomBytes(32).toString("base64url");
  const ciphertext = Buffer.concat([cipher.update(key, "utf8"), cipher.final()]);
  return Buffer.concat([iv, cipher.getAuthTag(), ciphertext]).toString("base64");
}

export function decryptApiKey(stored: string) {
  const bytes = Buffer.from(stored, "base64");
  const cipher = createDecipheriv("aes-256-gcm", encryptionKey(), bytes.subarray(0, 12));
  cipher.setAuthTag(bytes.subarray(12, 28));
  return Buffer.concat([cipher.update(bytes.subarray(28)), cipher.final()]).toString("utf8");
}

export function acceptsApiKey(stored: string, authorization: string | null) {
  const match = /^Bearer +([A-Za-z0-9_-]{43})$/i.exec(authorization ?? "");
  return !!match && timingSafeEqual(Buffer.from(decryptApiKey(stored)), Buffer.from(match[1]));
}
