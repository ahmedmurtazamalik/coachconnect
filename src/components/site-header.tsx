"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";

type HeaderUser = {
  name?: string | null;
  role: "ATHLETE" | "COACH";
};

export function SiteHeader({ user }: { user?: HeaderUser }) {
  return (
    <header className="border-b border-[var(--line)] bg-white">
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-6">
        <Link className="font-black tracking-tight" href="/">CoachConnect</Link>
        {user ? (
          <nav aria-label="Account" className="flex items-center gap-4 text-sm">
            <span className="hidden text-[var(--muted)] sm:inline">{user.name}</span>
            <Link className="font-bold text-[var(--accent)]" href="/dashboard">Dashboard</Link>
            <button
              className="min-h-11 rounded-full border border-[var(--line)] px-4 font-bold"
              onClick={() => signOut({ callbackUrl: "/" })}
              type="button"
            >
              Sign out
            </button>
          </nav>
        ) : (
          <nav aria-label="Account" className="flex items-center gap-4 text-sm">
            <Link className="font-bold" href="/auth/sign-in">Sign in</Link>
            <Link className="rounded-full bg-[var(--accent)] px-4 py-2 font-bold text-white" href="/auth/sign-up">Join</Link>
          </nav>
        )}
      </div>
    </header>
  );
}
