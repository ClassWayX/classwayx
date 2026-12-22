import {afterEach, beforeEach, expect, it, vi} from "vitest";
import {redirect} from "next/navigation";
import {requireUserId} from "./requireUserId";

vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  headers: async () => new Headers({cookie: "session=test"}),
}));
vi.mock("next/navigation", () => ({
  redirect: vi.fn(() => { throw new Error("redirect"); }),
}));

beforeEach(() => {
  vi.stubEnv("AUTH_API_KEY", "test-key");
});
afterEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

it.each([
  ["http://localhost:3002/sign-in", "http://localhost:3000", "http://localhost:3002/sign-in?redirect_url=http%3A%2F%2Flocalhost%3A3000%2Fdashboard"],
  ["https://app.example/sign-in", "https://app.example", "https://app.example/sign-in?redirect_url=https%3A%2F%2Fapp.example%2Fdashboard"],
])("redirects anonymous requests via %s", async (signIn, base, expected) => {
  vi.stubEnv("AUTH_SIGN_IN_URL", signIn);
  vi.stubEnv("APP_PUBLIC_URL", base);
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({status: 200, data: null})));
  await expect(requireUserId("/dashboard")).rejects.toThrow("redirect");
  expect(redirect).toHaveBeenCalledWith(expected);
});

it("returns the authenticated user ID", async () => {
  const fetchMock = vi.fn().mockResolvedValue(Response.json({status: 200, data: {
    session: {id: "s", userId: "u", token: "token", createdAt: "", updatedAt: "", expiresAt: ""},
    user: {id: "u", name: "Alice", email: "alice@example.org", emailVerified: true, createdAt: "", updatedAt: ""},
  }}));
  vi.stubGlobal("fetch", fetchMock);
  await expect(requireUserId("/")).resolves.toBe("u");
  expect(fetchMock).toHaveBeenCalledWith("http://auth:3000/api/auth/microservices/get-session", expect.objectContaining({
    headers: {cookie: "session=test", "Auth-Api-Key": "test-key"},
  }));
});

it("stops rendering when auth rejects the service credential", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json({status: 403}, {status: 403})));
  await expect(requireUserId("/")).rejects.toThrow("403");
  expect(redirect).not.toHaveBeenCalled();
});
