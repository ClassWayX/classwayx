import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import searchParamsWithRedirect from "@/utils/authentication/searchParamsWithRedirect";
import {Suspense} from "react";

export const metadata: Metadata = { title: "登录 | ClassWayX" };

export default async function SignInPage({ searchParams }: {
  searchParams: searchParamsWithRedirect
}) {
  return <Suspense fallback={null}>
    <SignInPageWrapper searchParams={searchParams} />
  </Suspense>
}

async function SignInPageWrapper({ searchParams }: { searchParams: searchParamsWithRedirect }) {
  const paramsResolved = await searchParams
  return <AuthForm mode="sign-in" redirectUrl={paramsResolved.redirect_url ?? ''}/>;
}