import { describe, expect, it } from "vitest";

import { signInSchema, signUpSchema } from "./auth-validation";

const credentials = { username: "User_1.test", password: "valid-password" };

describe("signUpSchema", () => {
  it.each([
    { length: 11, accepted: false },
    { length: 12, accepted: true },
    { length: 128, accepted: true },
    { length: 129, accepted: false },
  ])("validates password length $length", ({ length, accepted }) => {
    const result = signUpSchema.safeParse({
      ...credentials,
      password: "a".repeat(length),
    });

    expect(result.success).toBe(accepted);
  });

  it.each([
    { length: 2, accepted: false },
    { length: 3, accepted: true },
    { length: 30, accepted: true },
    { length: 31, accepted: false },
  ])("validates username length $length", ({ length, accepted }) => {
    const result = signUpSchema.safeParse({
      ...credentials,
      username: "a".repeat(length),
    });

    expect(result.success).toBe(accepted);
  });

  it("rejects characters outside the username alphabet", () => {
    const result = signUpSchema.safeParse({ ...credentials, username: "user-test" });

    expect(result.success).toBe(false);
  });

  it("trims surrounding username whitespace and preserves password whitespace", () => {
    const password = ` ${credentials.password} `;

    expect(signUpSchema.parse({ username: ` ${credentials.username} `, password })).toEqual({
      username: credentials.username,
      password,
    });
  });
});

describe("signInSchema", () => {
  it("rejects an empty password", () => {
    expect(signInSchema.safeParse({ ...credentials, password: "" }).success).toBe(false);
  });

  it("accepts a password shorter than the registration minimum", () => {
    expect(signInSchema.safeParse({ ...credentials, password: "short" }).success).toBe(true);
  });
});
