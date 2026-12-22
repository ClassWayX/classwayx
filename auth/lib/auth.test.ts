import { afterEach, expect, it, vi } from "vitest";

vi.mock("@/lib/prisma", () => ({
  getPrisma: () => ({}),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

it.each([
  [undefined, undefined],
  ["", undefined],
  ["example.com", "example.com"],
])("sets the session cookie domain for AUTH_COOKIE_DOMAIN=%s", async (cookieDomain, expectedDomain) => {
  vi.resetModules();
  vi.stubEnv("BETTER_AUTH_URL", "https://auth.example.com");
  vi.stubEnv("BETTER_AUTH_SECRET", "test-secret-for-cookie-domain-config");
  vi.stubEnv("AUTH_COOKIE_DOMAIN", cookieDomain);

  const { getAuth } = await import("./auth");
  const context = await getAuth().$context;

  expect(context.authCookies.sessionToken.attributes.domain).toBe(expectedDomain);
});
