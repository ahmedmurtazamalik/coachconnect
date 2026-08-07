"use client";

import Link from "next/link";
import { signOut } from "next-auth/react";

type HeaderUser = {
  name?: string | null;
  role: "ATHLETE" | "COACH";
};

export function SiteHeader({ user }: { user?: HeaderUser }) {
  return (
    <header className="sticky top-0 z-50 border-b border-[#28323c] bg-[#0d1114]/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-2 px-5 sm:gap-4 sm:px-8">
        <Link className="flex items-center gap-2 whitespace-nowrap font-heading text-base font-black uppercase tracking-wider text-white transition-opacity hover:opacity-90 sm:text-xl" href="/">
          <span className="inline-block h-3 w-3 rounded-full bg-[#e3fe00]"></span>
          CoachConnect
        </Link>
        {user ? (
          <nav aria-label="Account" className="flex items-center gap-2 text-sm font-bold sm:gap-4">
            <span className="hidden text-[#9da9b4] sm:inline">{user.name}</span>
            <Link className="inline-flex min-h-[44px] items-center whitespace-nowrap text-xs font-extrabold uppercase tracking-wider text-[#e3fe00] hover:underline" href="/dashboard">
              Dashboard
            </Link>
            <button
              className="min-h-[44px] cursor-pointer whitespace-nowrap rounded-full border border-[#28323c] bg-[#161c22] px-4 text-xs font-extrabold uppercase tracking-wider text-white transition-all hover:border-[#e3fe00]/50 hover:bg-[#1e262f] active:scale-95 sm:px-5"
              onClick={() => signOut({ callbackUrl: "/" })}
              type="button"
            >
              Sign out
            </button>
          </nav>
        ) : (
          <nav aria-label="Account" className="flex items-center gap-2 text-sm font-bold sm:gap-4">
            <Link className="inline-flex min-h-[44px] items-center whitespace-nowrap text-xs font-extrabold uppercase tracking-wider text-white transition-colors hover:text-[#e3fe00]" href="/auth/sign-in">
              Sign in
            </Link>
            <Link className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full bg-[#e3fe00] px-4 py-2 text-xs font-black uppercase tracking-wider text-[#0d1114] shadow-[0_0_20px_rgba(227,254,0,0.2)] transition-all hover:scale-105 hover:bg-[#cce400] active:scale-95 sm:px-5" href="/auth/sign-up">
              Join
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
