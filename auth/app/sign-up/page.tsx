import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";
import type searchParamsWithRedirect from "@/utils/authentication/searchParamsWithRedirect";
import { Suspense } from "react";

export const metadata: Metadata = { title: "注册 | ClassWayX" };

export default function SignUpPage({ searchParams }: {
  searchParams: searchParamsWithRedirect;
}) {
  return <Suspense fallback={null}>
    <SignUpPageWrapper searchParams={searchParams} />
  </Suspense>

}

async function SignUpPageWrapper({ searchParams }: { searchParams: searchParamsWithRedirect }) {
  const { redirect_url } = await searchParams;
  const redirectUrl = typeof redirect_url === "string" && redirect_url ? redirect_url : undefined;

  return <AuthForm mode="sign-up" redirectUrl={redirectUrl} />;
}
