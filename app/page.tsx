import Link from "next/link";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/src/features/auth/config";
import { SiteHeader } from "@/src/components/site-header";
import { CoachCard } from "@/src/features/coaches/components";
import { listCoachSummaries } from "@/src/features/coaches/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [featuredCoaches, session] = await Promise.all([
    listCoachSummaries({}),
    getServerSession(getAuthOptions()),
  ]);
  const displayCoaches = featuredCoaches.slice(0, 3);
  const headerUser = session?.user ? { name: session.user.name, role: session.user.role } : undefined;

  return (
    <div className="min-h-screen bg-[#0d1114] text-white">
      <SiteHeader user={headerUser} />
      <main>
        {/* HERO SECTION */}
        <section className="relative overflow-hidden border-b border-[#28323c] px-5 py-20 sm:px-8 lg:py-28">
          <div className="pointer-events-none absolute -top-40 right-0 h-96 w-96 rounded-full bg-[#e3fe00]/5 blur-3xl"></div>
          <div className="mx-auto max-w-7xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#e3fe00]/30 bg-[#e3fe00]/10 px-4 py-1.5 text-xs font-black uppercase tracking-[0.2em] text-[#e3fe00]">
              <span className="h-2 w-2 rounded-full bg-[#e3fe00] animate-pulse"></span>
              CoachConnect · Local Sports Coaching
            </div>

            <h1 className="mt-8 max-w-5xl text-5xl font-black uppercase leading-[0.95] tracking-tight font-heading sm:text-7xl lg:text-8xl">
              Find the right coach for what you are <span className="text-[#e3fe00]">actually</span> working on.
            </h1>

            <p className="mt-6 max-w-2xl text-lg font-normal leading-relaxed text-[#9da9b4] sm:text-xl">
              Browse focused local coaches in Basketball, Strength, and Running. Compare their approach, transparent hourly rates, and reserve a real open session without phone tag.
            </p>

            {/* CTAs */}
            <div className="mt-10 flex flex-wrap items-center gap-4">
              <Link
                className="inline-flex min-h-[52px] items-center justify-center rounded-full bg-[#e3fe00] px-8 py-3.5 font-black uppercase tracking-wider text-xs text-[#0d1114] transition-all hover:bg-[#cce400] hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(227,254,0,0.25)]"
                href="/coaches"
              >
                Browse coaches →
              </Link>
              <Link
                className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-[#28323c] bg-[#161c22] px-8 py-3.5 font-extrabold uppercase tracking-wider text-xs text-white transition-all hover:border-[#e3fe00]/50 hover:bg-[#1e262f] active:scale-95"
                href="/auth/sign-in"
              >
                Sign in
              </Link>
              <Link
                className="inline-flex min-h-[52px] items-center justify-center rounded-full border border-transparent px-6 py-3.5 font-extrabold uppercase tracking-wider text-xs text-[#9da9b4] transition-colors hover:text-[#e3fe00]"
                href="/auth/sign-up"
              >
                Join as coach or athlete
              </Link>
            </div>

            {/* SPORT DISCIPLINE QUICK LINKS */}
            <div className="mt-16 border-t border-[#28323c] pt-10">
              <p className="text-xs font-black uppercase tracking-[0.2em] text-[#9da9b4]">Sports Disciplines Available</p>
              <div className="mt-4 flex flex-wrap gap-3">
                {["Basketball", "Strength", "Running"].map((sport) => (
                  <Link
                    key={sport}
                    href={`/coaches?sport=${sport}`}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#28323c] bg-[#161c22] px-5 py-3 text-sm font-bold transition-all hover:border-[#e3fe00] hover:bg-[#1e262f] hover:text-[#e3fe00] active:scale-95"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-[#e3fe00]"></span>
                    {sport}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="border-b border-[#28323c] bg-[#0d1114] px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-black uppercase tracking-[0.2em] text-[#e3fe00]">Structured Marketplace</p>
            <h2 className="mt-3 text-4xl font-black uppercase tracking-tight font-heading sm:text-5xl">
              How CoachConnect Works
            </h2>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-[#28323c] bg-[#161c22] p-8 transition-all hover:border-[#e3fe00]/40 hover:bg-[#1e262f]">
                <div className="text-4xl font-black text-[#e3fe00] font-heading">01</div>
                <h3 className="mt-4 text-xl font-bold uppercase font-heading">Search by Sport or AI Intent</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9da9b4]">
                  Filter by sport specialty or type natural language prompts to match with coaches who focus on your exact goal.
                </p>
              </div>

              <div className="rounded-2xl border border-[#28323c] bg-[#161c22] p-8 transition-all hover:border-[#e3fe00]/40 hover:bg-[#1e262f]">
                <div className="text-4xl font-black text-[#e3fe00] font-heading">02</div>
                <h3 className="mt-4 text-xl font-bold uppercase font-heading">Compare Approach & Rates</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9da9b4]">
                  View transparent hourly session rates, coaching style, target athlete levels, location labels, and booking-bound athlete reviews.
                </p>
              </div>

              <div className="rounded-2xl border border-[#28323c] bg-[#161c22] p-8 transition-all hover:border-[#e3fe00]/40 hover:bg-[#1e262f]">
                <div className="text-4xl font-black text-[#e3fe00] font-heading">03</div>
                <h3 className="mt-4 text-xl font-bold uppercase font-heading">Reserve & Train</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9da9b4]">
                  Select open UTC calendar slots directly on the coach profile, confirm your booking, and generate personalized AI training plans.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURED COACHES SECTION */}
        <section className="bg-[#12171c] px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.2em] text-[#e3fe00]">Available Locally</p>
                <h2 className="mt-2 text-4xl font-black uppercase tracking-tight font-heading sm:text-5xl">Meet a few coaches</h2>
              </div>
              <Link className="inline-flex min-h-[44px] items-center font-extrabold uppercase text-xs tracking-wider text-[#e3fe00] hover:underline" href="/coaches">
                See every coach →
              </Link>
            </div>

            {displayCoaches.length ? (
              <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {displayCoaches.map((coach) => (
                  <CoachCard coach={coach} key={coach.id} />
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-[#28323c] bg-[#161c22] p-10 text-center text-[#9da9b4]">
                Coach profiles will appear after the demo database is seeded.
              </div>
            )}
          </div>
        </section>

        {/* BOTTOM CTA BANNER */}
        <section className="border-t border-[#28323c] bg-[#0d1114] px-5 py-20 sm:px-8">
          <div className="mx-auto max-w-5xl rounded-3xl border border-[#e3fe00]/30 bg-gradient-to-br from-[#161c22] via-[#12171c] to-[#1e262f] p-10 text-center sm:p-16">
            <h2 className="text-4xl font-black uppercase tracking-tight font-heading sm:text-6xl">
              Ready to elevate your training?
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-base text-[#9da9b4]">
              Join CoachConnect today as an athlete looking for local guidance or as a coach publishing real session availability.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <Link
                className="inline-flex min-h-[50px] items-center rounded-full bg-[#e3fe00] px-8 py-3 font-black uppercase tracking-wider text-xs text-[#0d1114] transition-all hover:bg-[#cce400] hover:scale-105 active:scale-95"
                href="/coaches"
              >
                Find your coach
              </Link>
              <Link
                className="inline-flex min-h-[50px] items-center rounded-full border border-[#28323c] bg-[#161c22] px-8 py-3 font-extrabold uppercase tracking-wider text-xs text-white transition-all hover:border-[#e3fe00]/50 hover:bg-[#1e262f] active:scale-95"
                href="/auth/sign-up"
              >
                Create account
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-[#28323c] bg-[#090c0e] px-5 py-12 text-sm text-[#9da9b4] sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6">
          <div>
            <p className="font-black uppercase tracking-wider text-white font-heading text-lg">CoachConnect</p>
            <p className="mt-1 text-xs">Direct sports coaching marketplace & availability booking.</p>
          </div>
          <div className="flex flex-wrap gap-6 font-bold uppercase text-xs tracking-wider">
            <Link className="hover:text-[#e3fe00]" href="/coaches">Coaches</Link>
            <Link className="hover:text-[#e3fe00]" href="/auth/sign-in">Sign In</Link>
            <Link className="hover:text-[#e3fe00]" href="/auth/sign-up">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
