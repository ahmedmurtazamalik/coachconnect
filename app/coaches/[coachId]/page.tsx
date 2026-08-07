import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { SiteFooter } from "@/src/components/site-footer";
import { SiteHeader } from "@/src/components/site-header";
import { ReviewAthleteLink } from "@/src/features/athletes/components";
import { getAuthOptions } from "@/src/features/auth/config";
import { SlotPicker } from "@/src/features/bookings/components";
import { RatingStars } from "@/src/features/coaches/components";
import { getPublicCoachProfile } from "@/src/features/coaches/queries";
import { PublicLocationMap } from "@/src/components/location-map";

export const dynamic = "force-dynamic";

type CoachProfilePageProps = { params: Promise<{ coachId: string }> };

export default async function CoachProfilePage({ params }: CoachProfilePageProps) {
  const { coachId } = await params;
  const [coach, session] = await Promise.all([getPublicCoachProfile(coachId), getServerSession(getAuthOptions())]);
  if (!coach) notFound();

  return (
    <>
      <SiteHeader user={session?.user} />
      <main className="mx-auto min-h-screen max-w-7xl px-5 py-10 sm:px-8">
        <nav aria-label="Breadcrumb"><Link className="font-extrabold text-[var(--accent)]" href="/coaches">← All coaches</Link></nav>
        <section className="mt-10 grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div>
            <div className="grid gap-7 sm:grid-cols-[300px_1fr] sm:items-start">
              <Image alt={`${coach.name}, ${coach.sports.join(" and ")} coach`} className="aspect-[3/2] w-full rounded-[2rem] object-cover shadow-[0_22px_55px_rgba(13,107,79,0.12)]" height={640} priority src={coach.photoPath} width={960} />
              <div>
                <p className="text-sm font-extrabold uppercase tracking-[0.16em] text-[var(--accent)]">{coach.sports.join(" · ")}</p>
                <h1 className="mt-2 text-4xl font-extrabold tracking-[-0.05em] sm:text-5xl">{coach.name}</h1>
                <p className="mt-3 text-xl font-bold">{coach.headline}</p>
                <div className="mt-4"><RatingStars rating={coach.rating} reviewCount={coach.reviewCount} /></div>
                <p className="mt-3 font-semibold text-[var(--muted)]">{coach.locationLabel} · ${(coach.hourlyRateCents / 100).toFixed(0)} per session</p>
                <p className="mt-2 text-sm font-bold text-[var(--accent)]">{coach.trainingFormats.map(format => format === "ONLINE" ? "Online" : "In person").join(" · ")}</p>
              </div>
            </div>
            <section className="mt-10 border-t border-[var(--line)] pt-8">
              <h2 className="text-2xl font-extrabold tracking-[-0.035em]">How {coach.name.split(" ")[0]} coaches</h2>
              <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--muted)]">{coach.bio}</p>
              <dl className="mt-6 grid gap-5 sm:grid-cols-3">
                <div><dt className="font-extrabold">Specialties</dt><dd className="mt-2 text-[var(--muted)]">{coach.specialties.join(", ")}</dd></div>
                <div><dt className="font-extrabold">Athlete levels</dt><dd className="mt-2 text-[var(--muted)]">{coach.levels.join(", ")}</dd></div>
                <div><dt className="font-extrabold">Style</dt><dd className="mt-2 text-[var(--muted)]">{coach.coachingStyle}</dd></div>
              </dl>
            </section>
            <section className="mt-8"><h2 className="mb-4 text-2xl font-extrabold">Training location</h2><PublicLocationMap label={coach.locationLabel} latitude={coach.latitude} longitude={coach.longitude} /></section>
            <section className="mt-10 border-t border-[var(--line)] pt-8">
              <h2 className="text-2xl font-extrabold tracking-[-0.035em]">Athlete reviews</h2>
              {coach.reviews.length ? (
                <ul className="mt-5 grid gap-4">
                  {coach.reviews.map((review) => (
                    <li className="rounded-[1.5rem] border border-[var(--line)] bg-white p-5" key={review.id}>
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <ReviewAthleteLink athleteId={review.athleteId} athleteName={review.athleteName} available={review.athleteAvailable} photoPath={review.athletePhotoPath} />
                        <p className="rounded-full bg-[var(--gold-soft)] px-3 py-2 text-sm font-extrabold">★ {review.rating}/5</p>
                      </div>
                      {review.comment ? <p className="mt-3 leading-7 text-[var(--muted)]">{review.comment}</p> : null}
                      <time className="mt-2 block text-sm text-[var(--muted)]" dateTime={review.sessionAt.toISOString()}>Session: {new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" }).format(review.sessionAt)} UTC</time>
                    </li>
                  ))}
                </ul>
              ) : <p className="mt-3 text-[var(--muted)]">No reviews yet. This coach is new to CoachConnect.</p>}
            </section>
          </div>
          <aside className="self-start rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_18px_45px_rgba(23,28,25,0.08)] lg:sticky lg:top-24">
            <h2 className="text-2xl font-extrabold tracking-[-0.035em]">Book a session</h2>
            <p className="mt-2 text-[var(--muted)]">Open times are shown in UTC.</p>
            <div className="mt-5">
              {!session?.user ? <Link className="inline-flex min-h-12 items-center rounded-xl bg-[var(--accent)] px-6 font-extrabold text-white" data-interactive="button" href={`/auth/sign-in?callbackUrl=${encodeURIComponent(`/coaches/${coach.id}`)}`}>Sign in to book</Link> : session.user.id === coach.id ? <p className="rounded-xl bg-[var(--background)] p-4 text-[var(--muted)]">You cannot request your own coaching session. Manage this availability from your dashboard.</p> : session.user.role === "ATHLETE" || session.user.role === "DUAL" ? <SlotPicker slots={coach.slots} /> : <p className="rounded-xl bg-[var(--background)] p-4 text-[var(--muted)]">Coach accounts cannot book sessions. Manage your own availability from the dashboard.</p>}
            </div>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
