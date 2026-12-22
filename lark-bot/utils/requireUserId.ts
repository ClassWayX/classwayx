import {headers} from "next/headers";
import {redirect} from "next/navigation";
import getSession from "./getSession";

export async function requireUserId(path: string) {
  const requestHeaders = await headers();
  const session = await getSession(requestHeaders.get("cookie") ?? "");
  if (session.status !== 200) {
    throw new Error(`Auth session lookup failed (status ${session.status})`);
  }
  if (session.data) return session.data.user.id;

  const signInUrl = process.env.AUTH_SIGN_IN_URL!
  const publicUrl = process.env.LARK_BOT_PUBLIC_URL!

  const destination = new URL(signInUrl);
  destination.searchParams.set("redirect_url", new URL(path, publicUrl).href);
  redirect(destination.href);
}
