import Image from "next/image";
import Link from "next/link";
import { SiteFooter } from "@/src/components/site-footer";
import { SiteHeader } from "@/src/components/site-header";
import { getSiteHeaderUser } from "@/src/features/auth/header";
import { CoachCard } from "@/src/features/coaches/components";
import { listCoachSummaries } from "@/src/features/coaches/queries";

export const dynamic = "force-dynamic";

const steps = [
  { number: "01", title: "Find your fit", body: "Browse by sport, level, specialty, and coaching style—or describe what you need in your own words." },
  { number: "02", title: "Choose an open time", body: "Compare real profiles and reserve a published session without waiting for messages or callbacks." },
  { number: "03", title: "Keep building", body: "Track sessions, leave verified reviews, and turn completed coaching into a structured training plan." },
];

const sports = ["Basketball", "Strength", "Running", "Beginner friendly", "Technical coaching", "Focused sessions"];
const featuredSports = [
  { name: "Basketball", image: "/sports/basketball.jpg" },
  { name: "Football (Soccer)", image: "/sports/football.jpg" },
  { name: "Running", image: "/sports/running.jpg" },
  { name: "Strength", image: "/sports/strength.jpg" },
  { name: "Swimming", image: "/sports/swimming.jpg" },
  { name: "Tennis", image: "/sports/tennis.jpg" },
] as const;

export default async function HomePage() {
  const [coaches, headerUser] = await Promise.all([listCoachSummaries({}), getSiteHeaderUser()]);
  const featuredCoaches = coaches.slice(0, 3);
  const heroCoach = featuredCoaches[0];

  return (
    <>
      <SiteHeader user={headerUser} />
      <main className="overflow-hidden">
        <section className="hero-stage relative isolate min-h-[calc(100vh-4.75rem)] overflow-hidden px-5 py-16 sm:px-8 lg:py-20">
          <div aria-hidden="true" className="motion-orb motion-orb-one" />
          <div aria-hidden="true" className="motion-orb motion-orb-two" />
          <div aria-hidden="true" className="hero-grid" />
          <div className="relative mx-auto grid max-w-7xl items-center gap-14 lg:grid-cols-[1.08fr_0.92fr]">
            <div className="hero-copy reveal-up">
              <p className="eyebrow"><span className="pulse-dot" /> Focused coaching. Clearer progress.</p>
              <h1 className="mt-6 max-w-4xl text-[clamp(3.5rem,7.2vw,7rem)] font-extrabold leading-[0.92] tracking-[-0.075em]">The right coach changes <span className="text-[var(--accent)]">how you train.</span></h1>
              <p className="mt-7 max-w-2xl text-lg font-medium leading-8 text-[var(--muted)] sm:text-xl">Find focused sports coaches, compare how they work, and book a real open session—all in one place.</p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link className="inline-flex min-h-14 items-center gap-2 rounded-full bg-[var(--accent)] px-7 font-extrabold text-white" data-interactive="button" href="/coaches">Find your coach <span aria-hidden="true">↗</span></Link>
                <Link className="inline-flex min-h-14 items-center rounded-full border border-[var(--line-strong)] bg-white/75 px-7 font-extrabold backdrop-blur" data-interactive="button" href="#how-it-works">See how it works</Link>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm font-bold text-[var(--muted)]">
                <span className="flex items-center gap-2"><span className="check-mark">✓</span> Database-backed profiles</span>
                <span className="flex items-center gap-2"><span className="check-mark">✓</span> Real open availability</span>
                <span className="flex items-center gap-2"><span className="check-mark">✓</span> Verified booking reviews</span>
              </div>
            </div>

            <div className="hero-visual reveal-up reveal-delay relative mx-auto w-full max-w-xl lg:mx-0 lg:ml-auto">
              <div className="hero-card relative overflow-hidden rounded-[2.25rem] border border-white/70 bg-white p-3 shadow-[0_35px_90px_rgba(13,107,79,0.18)]">
                {heroCoach ? (
                  <>
                    <Image alt={`${heroCoach.name}, coach`} className="aspect-[4/4.4] w-full rounded-[1.7rem] object-cover" height={760} priority src={heroCoach.photoPath} width={680} />
                    <Link aria-label={`View ${heroCoach.name}'s profile`} className="absolute inset-x-6 bottom-6 rounded-[1.4rem] border border-white/60 bg-white/90 p-5 shadow-xl backdrop-blur-xl" data-interactive="card" href={`/coaches/${heroCoach.id}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div><p className="text-sm font-extrabold uppercase tracking-[0.13em] text-[var(--accent)]">{heroCoach.sports.join(" · ")}</p><p className="mt-1 text-2xl font-extrabold tracking-[-0.035em]">{heroCoach.name}</p><p className="mt-1 text-sm font-semibold text-[var(--muted)]">{heroCoach.headline}</p></div>
                        <span className="shrink-0 rounded-full bg-[var(--mint)] px-3 py-2 text-xs font-extrabold text-[var(--accent-strong)]">View profile</span>
                      </div>
                    </Link>
                  </>
                ) : (
                  <div className="grid aspect-[4/4.4] place-items-center rounded-[1.7rem] bg-[var(--mint)] p-10 text-center"><div><Image alt="" aria-hidden="true" className="mx-auto" height={90} src="/coachconnect-mark.svg" width={90} /><p className="mt-6 text-2xl font-extrabold">Coach profiles appear here</p><p className="mt-2 text-[var(--muted)]">Seed the demo database to browse available coaches.</p></div></div>
                )}
              </div>
              <div className="floating-note floating-note-top"><span className="pulse-dot" /> Open times listed live</div>
              <div className="floating-note floating-note-bottom">Training plan ready <span aria-hidden="true">✓</span></div>
            </div>
          </div>
        </section>

        <div className="marquee-shell border-y border-[var(--line)] py-4" aria-label="CoachConnect specialties">
          <div className="marquee-track">
            {sports.map((sport) => <span className="flex items-center gap-5 whitespace-nowrap text-sm font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]" key={sport}><span aria-hidden="true" className="text-[var(--gold)]">✦</span>{sport}</span>)}
            <span aria-hidden="true" className="contents">{sports.map((sport) => <span className="flex items-center gap-5 whitespace-nowrap text-sm font-extrabold uppercase tracking-[0.14em] text-[var(--muted)]" key={`duplicate-${sport}`}><span className="text-[var(--gold)]">✦</span>{sport}</span>)}</span>
          </div>
        </div>

        <section className="section-pad bg-[var(--surface-soft)]" aria-labelledby="popular-sports-heading">
          <div className="mx-auto max-w-7xl">
            <p className="eyebrow">Find your starting point</p>
            <h2 className="section-title mt-5" id="popular-sports-heading">Popular sports, real coaching</h2>
            <p className="section-lead">Explore a few of the sports available in our expanded catalog, then filter coaches across all 25 options.</p>
            <div className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-3">
              {featuredSports.map((sport) => <Link className="group relative min-h-52 overflow-hidden rounded-[1.5rem] bg-[var(--foreground)]" data-interactive="card" href={`/coaches?sport=${encodeURIComponent(sport.name)}`} key={sport.name}>
                <Image alt={`${sport.name} coaching`} className="absolute inset-0 h-full w-full object-cover opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-65" height={640} src={sport.image} width={960} />
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-12 text-lg font-black text-white sm:text-2xl">{sport.name}</span>
              </Link>)}
            </div>
          </div>
        </section>

        <section className="section-anchor section-pad" id="how-it-works">
          <div className="mx-auto max-w-7xl">
            <div className="max-w-3xl">
              <p className="eyebrow">A simpler route to better coaching</p>
              <h2 className="section-title mt-5">How CoachConnect works</h2>
              <p className="section-lead">No directories full of vague promises. Start with what you want to improve and move from discovery to a booked session.</p>
            </div>
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {steps.map((step, index) => <li className="process-card lift-card reveal-up" key={step.number} style={{ animationDelay: `${index * 110}ms` }}><span className="step-number">{step.number}</span><h3 className="mt-10 text-2xl font-extrabold tracking-[-0.035em]">{step.title}</h3><p className="mt-3 leading-7 text-[var(--muted)]">{step.body}</p></li>)}
            </ol>
          </div>
        </section>

        <section className="section-anchor section-pad bg-[var(--surface-soft)]" id="featured-coaches">
          <div className="mx-auto max-w-7xl">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div><p className="eyebrow">Real profiles, real approaches</p><h2 className="section-title mt-5">Coaching built around your goal</h2></div>
              <Link className="inline-flex min-h-12 items-center rounded-full border border-[var(--line-strong)] bg-white px-6 font-extrabold" data-interactive="button" href="/coaches">Explore every coach <span className="ml-2" aria-hidden="true">→</span></Link>
            </div>
            {featuredCoaches.length ? <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">{featuredCoaches.map((coach) => <CoachCard coach={coach} key={coach.id} />)}</div> : <p className="mt-8 rounded-[2rem] border border-dashed border-[var(--line-strong)] p-8 text-[var(--muted)]">Coach profiles will appear after the demo database is seeded.</p>}
          </div>
        </section>

        <section className="section-anchor section-pad" id="why-coachconnect">
          <div className="mx-auto max-w-7xl">
            <div className="grid gap-6 lg:grid-cols-[0.92fr_1.08fr]">
              <article className="bento-card profile-fit-card min-h-[30rem]">
                <div className="relative z-10"><p className="eyebrow eyebrow-light">Choose by fit</p><h2 className="mt-5 max-w-lg text-4xl font-extrabold leading-[1.02] tracking-[-0.055em] sm:text-5xl">A profile should tell you more than a sport.</h2><p className="mt-6 max-w-lg text-lg leading-8 text-white/65">Compare specialties, athlete levels, coaching style, location, rates, availability, and reviews before you book.</p></div>
                <div aria-hidden="true" className="bento-rings" />
              </article>
              <div className="grid gap-6 sm:grid-cols-2">
                <article className="bento-card bg-[var(--mint)]"><span className="feature-icon">⌁</span><h3 className="mt-10 text-2xl font-extrabold tracking-[-0.035em]">Search naturally</h3><p className="mt-3 leading-7 text-[var(--muted)]">Describe the coaching you need, then refine database-backed results with clear filters.</p></article>
                <article className="bento-card bg-[var(--gold-soft)]"><span className="feature-icon">↗</span><h3 className="mt-10 text-2xl font-extrabold tracking-[-0.035em]">Book an actual opening</h3><p className="mt-3 leading-7 text-[var(--muted)]">Published availability means less back-and-forth and no double-booked slot.</p></article>
                <article className="bento-card bg-white sm:col-span-2"><div className="grid gap-8 sm:grid-cols-[1fr_auto] sm:items-end"><div><span className="feature-icon">✓</span><h3 className="mt-8 text-2xl font-extrabold tracking-[-0.035em]">Progress stays connected</h3><p className="mt-3 max-w-xl leading-7 text-[var(--muted)]">Completed bookings support athlete reviews and structured training plans, keeping the next step attached to real coaching.</p></div><div className="rounded-[1.5rem] bg-[var(--surface-soft)] p-5 text-sm font-bold text-[var(--muted)]"><p className="text-[var(--accent)]">Session complete</p><p className="mt-3">Review published</p><p className="mt-3">Training plan generated</p></div></div></article>
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 pt-4 sm:px-8 sm:pb-28">
          <div className="cta-panel relative mx-auto max-w-7xl overflow-hidden rounded-[2.5rem] bg-[var(--accent)] px-6 py-16 text-center text-white sm:px-10 sm:py-24">
            <div aria-hidden="true" className="cta-orb" />
            <div className="relative z-10 mx-auto max-w-3xl"><p className="eyebrow eyebrow-light justify-center">Your next session starts here</p><h2 className="mt-6 text-5xl font-extrabold leading-[0.96] tracking-[-0.06em] sm:text-7xl">Ready to train with direction?</h2><p className="mx-auto mt-6 max-w-xl text-lg leading-8 text-white/75">Browse coaches, compare how they work, and choose a session that fits what you want to improve.</p><Link className="mt-9 inline-flex min-h-14 items-center rounded-full bg-white px-8 font-extrabold text-[var(--accent-strong)]" data-interactive="button" href="/coaches">Browse coaches <span className="ml-2" aria-hidden="true">↗</span></Link></div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
