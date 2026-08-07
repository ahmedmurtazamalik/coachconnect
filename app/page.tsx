import Image from "next/image";
import Link from "next/link";
import { CoachCard } from "@/src/features/coaches/components";
import { listCoachSummaries } from "@/src/features/coaches/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const featuredCoaches = (await listCoachSummaries({})).slice(0, 3);
  return (
    <main>
      <section className="mx-auto flex min-h-[76vh] max-w-6xl flex-col justify-center px-5 py-20 sm:px-8">
        <div className="mb-8 flex items-center gap-3">
          <Image alt="" aria-hidden="true" height={52} priority src="/coachconnect-mark.svg" width={52} />
          <div>
            <p className="font-black tracking-tight">CoachConnect</p>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Local sports coaching</p>
          </div>
        </div>
        <h1 className="max-w-4xl text-5xl font-black leading-[1.02] sm:text-7xl">Find the right coach for what you are actually working on.</h1>
        <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted)]">Browse focused local coaches, compare their approach, and reserve a real open session without phone tag.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link className="inline-flex min-h-12 items-center rounded-full bg-[var(--accent)] px-6 font-bold text-white hover:bg-[var(--accent-strong)]" data-interactive="button" href="/coaches">Browse coaches</Link>
          <Link className="inline-flex min-h-12 items-center rounded-full border border-[var(--line)] bg-white px-6 font-bold" data-interactive="button" href="/auth/sign-in">Sign in</Link>
        </div>
      </section>
      <section className="border-t border-[var(--line)] bg-[#ebe9e1] px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--accent)]">Available locally</p><h2 className="mt-2 text-4xl font-black">Meet a few coaches</h2></div><Link className="font-bold text-[var(--accent)] underline" href="/coaches">See every coach</Link></div>
          {featuredCoaches.length ? <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{featuredCoaches.map((coach) => <CoachCard coach={coach} key={coach.id} />)}</div> : <p className="mt-6 text-[var(--muted)]">Coach profiles will appear after the demo database is seeded.</p>}
        </div>
      </section>
    </main>
  );
}
