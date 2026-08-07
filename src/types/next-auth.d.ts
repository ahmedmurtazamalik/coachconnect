import type { DefaultSession } from "next-auth";
import type { DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface User {
    role: "ATHLETE" | "COACH" | "DUAL";
  }

  interface Session {
    user: {
      id: string;
      role: "ATHLETE" | "COACH" | "DUAL";
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id?: string;
    role?: "ATHLETE" | "COACH" | "DUAL";
  }
}
