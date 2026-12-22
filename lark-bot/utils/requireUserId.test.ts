import {afterEach, expect, it, vi} from "vitest";
import {redirect} from "next/navigation";
import getSession from "./getSession";
import {requireUserId} from "./requireUserId";

vi.mock("next/headers", () => ({
  headers: async () => new Headers({cookie: "session=test"}),
}));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => { throw new Error("redirect"); }),
}));
vi.mock("./getSession", () => ({ default: vi.fn() }));

afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

it.each(["/dashboard", "/create-class"] as const)("redirects signed-out visitors back to %s after login", async path => {
  vi.stubEnv("AUTH_SIGN_IN_URL", "https://auth.example/sign-in");
  vi.stubEnv("LARK_BOT_PUBLIC_URL", "https://bot.example");
  vi.mocked(getSession).mockResolvedValueOnce({status: 200, data: null});

  await expect(requireUserId(path)).rejects.toThrow("redirect");
  expect(getSession).toHaveBeenCalledWith("session=test");
  const url = new URL(vi.mocked(redirect).mock.calls[0][0]);
  expect(url.origin + url.pathname).toBe("https://auth.example/sign-in");
  expect(url.searchParams.get("redirect_url")).toBe("https://bot.example" + path);
});

it("allows a validated session", async () => {
  vi.mocked(getSession).mockResolvedValueOnce({status: 200, data: {
    session: {id: "s", userId: "u", token: "token", createdAt: "", updatedAt: "", expiresAt: ""},
    user: {id: "u", name: "User", email: "u@example.org", emailVerified: true, createdAt: "", updatedAt: ""},
  }});
  await expect(requireUserId("/dashboard")).resolves.toBe("u");
  expect(redirect).not.toHaveBeenCalled();
});

it("stops rendering if auth rejects the service credential", async () => {
  vi.mocked(getSession).mockResolvedValueOnce({status: 403});
  await expect(requireUserId("/dashboard")).rejects.toThrow("403");
  expect(redirect).not.toHaveBeenCalled();
});
