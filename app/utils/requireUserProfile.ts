import {headers} from "next/headers";
import {redirect} from "next/navigation";
import getSession from "./getSession";

export async function requireUserProfile(path: string) {
  const requestHeaders = await headers();
  const session = await getSession(requestHeaders.get("cookie") ?? "");
  if (session.status !== 200) {
    throw new Error(`Auth session lookup failed (status ${session.status})`);
  }
  if (session.data) return session.data.user;

  const signInUrl = process.env.APP_SIGN_IN_URL || "/sign-in";
  const publicUrl = process.env.APP_RETURN_URL || "/";
  const returnUrl = publicUrl === "/" ? path : new URL(path, publicUrl).href;
  const destination = new URL(signInUrl, "http://localhost");
  destination.searchParams.set("redirect_url", returnUrl);
  redirect(signInUrl.startsWith("/") ? destination.pathname + destination.search + destination.hash : destination.href);
}

export type UserProfile = Awaited<ReturnType<typeof requireUserProfile>>