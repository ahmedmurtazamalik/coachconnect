import type { NextAuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { parseServerEnv } from "@/src/lib/env";
import { prisma } from "@/src/lib/prisma";
import { signInAttemptAllowed } from "./rate-limit";
import { authenticateCredentials } from "./service";

function createAuthOptions(secret: string | undefined): NextAuthOptions {
  return {
    secret,
    session: { strategy: "jwt" },
    pages: { signIn: "/auth/sign-in" },
    providers: [
      CredentialsProvider({
        name: "Email and password",
        credentials: {
          email: { label: "Email", type: "email" },
          password: { label: "Password", type: "password" },
        },
        authorize: async (credentials) => {
          const email = credentials?.email ?? "";
          if (!signInAttemptAllowed(email)) return null;

          return authenticateCredentials(
            { email, password: credentials?.password ?? "" },
            async (normalizedEmail) => prisma.user.findFirst({
              where: { email: normalizedEmail, deletedAt: null },
              select: { id: true, email: true, name: true, role: true, passwordHash: true },
            }),
          );
        },
      }),
    ],
    callbacks: {
      jwt({ token, user }) {
        if (user) {
          token.id = user.id;
          token.role = user.role;
        }
        return token;
      },
      session({ session, token }) {
        if (session.user) {
          session.user.id = token.id as string;
          session.user.role = token.role as "ATHLETE" | "COACH" | "DUAL";
        }
        return session;
      },
    },
  };
}

// Build-safe: Next.js may import the route while creating an image without runtime secrets.
export const authOptions = createAuthOptions(process.env.AUTH_SECRET);

export function getAuthOptions(): NextAuthOptions {
  const env = parseServerEnv(process.env);
  return createAuthOptions(env.AUTH_SECRET);
}
