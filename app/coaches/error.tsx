"use client";

import Link from "next/link";

export default function CoachesError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl items-center px-5 py-16 sm:px-8">
      <section className="w-full rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-8 sm:p-12">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Coach discovery</p>
        <h1 className="mt-3 text-4xl font-black">We could not load coaches</h1>
        <p className="mt-4 text-lg leading-8 text-[var(--muted)]">The marketplace data is temporarily unavailable. Your filters are safe; retry the request or return home.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button className="min-h-11 rounded-full bg-[var(--accent)] px-6 font-bold text-white" onClick={reset} type="button">Try again</button>
          <Link className="inline-flex min-h-11 items-center rounded-full border border-[var(--foreground)] px-6 font-bold" data-interactive="button" href="/">Return home</Link>
        </div>
      </section>
    </main>
  );
}
