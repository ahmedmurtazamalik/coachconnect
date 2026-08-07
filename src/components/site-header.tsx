"use client";

import Image from "next/image";
import Link from "next/link";
import { signOut } from "next-auth/react";

type HeaderUser = {
  name?: string | null;
  role: "ATHLETE" | "COACH" | "DUAL";
};

const navLinkClass = "nav-link min-h-11 items-center rounded-full px-4 text-sm font-bold";

export function SiteHeader({ user }: { user?: HeaderUser }) {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-[var(--line)]/80 bg-[var(--background)]/90 backdrop-blur-xl">
      <div className="mx-auto flex min-h-[4.75rem] max-w-7xl items-center justify-between gap-3 px-4 sm:px-8">
        <Link className="group flex shrink-0 items-center gap-2.5" href="/">
          <Image alt="" aria-hidden="true" className="transition-transform duration-300 group-hover:rotate-[-7deg] group-hover:scale-105" height={42} priority src="/coachconnect-mark.svg" width={42} />
          <span className="text-xl font-extrabold tracking-[-0.055em] sm:text-2xl">CoachConnect</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 md:flex">
          <Link className={`${navLinkClass} inline-flex`} data-interactive="nav" href="/coaches">Browse coaches</Link>
          <Link className={`${navLinkClass} inline-flex`} data-interactive="nav" href="/#how-it-works">How it works</Link>
          <Link className={`${navLinkClass} inline-flex`} data-interactive="nav" href="/#why-coachconnect">Why CoachConnect</Link>
        </nav>

        {user ? (
          <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
            <span className="hidden text-sm font-semibold text-[var(--muted)] lg:inline">{user.name}</span>
            <Link className={`${navLinkClass} hidden sm:inline-flex`} data-interactive="nav" href="/dashboard">Dashboard</Link>
            <button className="min-h-11 rounded-full border border-[var(--line)] bg-white px-3 text-sm font-bold sm:px-4" onClick={() => signOut({ callbackUrl: "/" })} type="button">Sign out</button>
          </nav>
        ) : (
          <nav aria-label="Account" className="flex items-center gap-1 sm:gap-2">
            <Link className={`${navLinkClass} hidden sm:inline-flex`} data-interactive="nav" href="/auth/sign-in">Sign in</Link>
            <Link className="inline-flex min-h-11 items-center rounded-full bg-[var(--accent)] px-4 text-sm font-extrabold text-white sm:px-5" data-interactive="button" href="/auth/sign-up">Join</Link>
          </nav>
        )}
      </div>
      <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl items-center justify-center gap-1 border-t border-[var(--line)]/70 px-2 py-1 md:hidden">
        <Link className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-xs font-extrabold" data-interactive="nav" href="/coaches">Coaches</Link>
        <Link className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-xs font-extrabold" data-interactive="nav" href="/#how-it-works">How it works</Link>
        <Link className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-xs font-extrabold" data-interactive="nav" href="/#why-coachconnect">Why us</Link>
        {user
          ? <Link className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-xs font-extrabold sm:hidden" data-interactive="nav" href="/dashboard">Dashboard</Link>
          : <Link className="nav-link inline-flex min-h-11 items-center rounded-full px-3 text-xs font-extrabold sm:hidden" data-interactive="nav" href="/auth/sign-in">Sign in</Link>}
      </nav>
    </header>
  );
}
