import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { username } from "better-auth/plugins/username";
import { getPrisma } from "@/lib/prisma";
import { MIN_PASSWORD_LENGTH } from "@/utils/auth-validation";
import { usernameSignUp } from "@/utils/username-sign-up";

function createAuth() {
  const cookieDomain = process.env.AUTH_COOKIE_DOMAIN;

  return betterAuth({
    database: prismaAdapter(getPrisma(), {
      provider: "postgresql",
      transaction: true,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
    },
    advanced: cookieDomain ? {
      crossSubDomainCookies: {
        enabled: true,
        domain: cookieDomain,
      },
    } : {},
    plugins: [username({ displayUsername: false }), usernameSignUp()],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  // The container provides database credentials at runtime.
  auth ??= createAuth();
  return auth;
}
