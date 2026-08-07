import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter } from "@/src/components/site-footer";
import { SiteHeader } from "@/src/components/site-header";
import { getSiteHeaderUser } from "@/src/features/auth/header";
import { getPublicAthleteProfile } from "@/src/features/athletes/queries";

export const dynamic = "force-dynamic";

type AthleteProfilePageProps = { params: Promise<{ athleteId: string }> };
const reviewDate = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function AthleteProfilePage({ params }: AthleteProfilePageProps) {
  const { athleteId } = await params;
  const [athlete, headerUser] = await Promise.all([getPublicAthleteProfile(athleteId), getSiteHeaderUser()]);
  if (!athlete) notFound();

  const firstName = athlete.name.split(" ")[0];
  return (
    <>
      <SiteHeader user={headerUser} />
      <main className="mx-auto min-h-[70vh] max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <nav aria-label="Breadcrumb"><Link className="font-extrabold text-[var(--accent)]" href="/coaches">← Browse coaches</Link></nav>
        <section className="mt-10 grid gap-8 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
          <aside className="rounded-[2rem] border border-[var(--line)] bg-white p-6 text-center shadow-[0_22px_55px_rgba(13,107,79,0.1)]">
            {athlete.photoPath ? <Image alt={`${athlete.name}, CoachConnect athlete`} className="mx-auto aspect-square w-full max-w-[18rem] rounded-[1.6rem] object-cover" height={480} priority src={athlete.photoPath} width={480} /> : <div aria-hidden="true" className="mx-auto grid aspect-square w-full max-w-[18rem] place-items-center rounded-[1.6rem] bg-[var(--mint)] text-7xl font-extrabold text-[var(--accent)]">{athlete.name.slice(0, 1).toUpperCase()}</div>}
            <p className="mt-5 text-xs font-extrabold uppercase tracking-[0.16em] text-[var(--accent)]">CoachConnect athlete</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-[-0.05em]">{athlete.name}</h1>
            {athlete.profile ? <p className="mt-3 font-semibold text-[var(--muted)]">{athlete.profile.experienceLevel} · {athlete.profile.locationLabel}</p> : <p className="mt-3 text-[var(--muted)]">Profile details not added yet.</p>}
          </aside>

          <div>
            {athlete.profile ? (
              <>
                <section className="rounded-[2rem] border border-[var(--line)] bg-white p-7 sm:p-9">
                  <p className="eyebrow">About {firstName}</p>
                  <p className="mt-5 text-lg font-medium leading-8 text-[var(--muted)]">{athlete.profile.bio}</p>
                  <dl className="mt-8 grid gap-5 sm:grid-cols-2">
                    <div className="rounded-2xl bg-[var(--surface-soft)] p-5"><dt className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--accent)]">Sports</dt><dd className="mt-2 text-lg font-extrabold">{athlete.profile.sports.join(" · ")}</dd></div>
                    <div className="rounded-2xl bg-[var(--mint)] p-5"><dt className="text-xs font-extrabold uppercase tracking-[0.14em] text-[var(--accent)]">Experience</dt><dd className="mt-2 text-lg font-extrabold">{athlete.profile.experienceLevel}</dd></div>
                  </dl>
                </section>
                <section className="mt-6 rounded-[2rem] bg-[var(--ink)] p-7 text-white sm:p-9">
                  <p className="eyebrow eyebrow-light">What comes next</p>
                  <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.045em]">Training goals</h2>
                  <p className="mt-4 text-lg leading-8 text-white/70">{athlete.profile.goals}</p>
                </section>
              </>
            ) : <section className="rounded-[2rem] border border-dashed border-[var(--line-strong)] p-8"><h2 className="text-2xl font-extrabold">Athlete profile coming soon</h2><p className="mt-3 text-[var(--muted)]">{firstName} has not added public training details yet.</p></section>}

            <section className="mt-10">
              <p className="eyebrow">Verified sessions</p>
              <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.045em]">Reviews by {firstName}</h2>
              {athlete.reviews.length ? <ul className="mt-5 grid gap-4">{athlete.reviews.map((review) => <li className="rounded-[1.5rem] border border-[var(--line)] bg-white p-6" key={review.id}><div className="flex flex-wrap items-center justify-between gap-3"><p className="font-extrabold">★ {review.rating}/5 for {review.coachAvailable ? <Link className="text-[var(--accent)] underline decoration-2 underline-offset-4" href={`/coaches/${review.coachId}`}>{review.coachName}</Link> : <span className="text-[var(--muted)]">Coach profile no longer available</span>}</p><time className="text-sm font-semibold text-[var(--muted)]" dateTime={review.sessionAt.toISOString()}>Session: {reviewDate.format(review.sessionAt)} UTC</time></div>{review.comment ? <p className="mt-3 leading-7 text-[var(--muted)]">{review.comment}</p> : null}</li>)}</ul> : <p className="mt-4 text-[var(--muted)]">No published reviews yet.</p>}
            </section>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
