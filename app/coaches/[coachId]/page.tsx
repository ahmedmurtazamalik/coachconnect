import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/src/features/auth/config";
import { SlotPicker } from "@/src/features/bookings/components";
import { RatingStars } from "@/src/features/coaches/components";
import { getPublicCoachProfile } from "@/src/features/coaches/queries";

export const dynamic = "force-dynamic";

type CoachProfilePageProps = { params: Promise<{ coachId: string }> };

export default async function CoachProfilePage({ params }: CoachProfilePageProps) {
  const { coachId } = await params;
  const [coach, session] = await Promise.all([getPublicCoachProfile(coachId), getServerSession(getAuthOptions())]);
  if (!coach) notFound();

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-5 py-10 sm:px-8">
      <nav aria-label="Breadcrumb"><Link className="font-bold text-[var(--accent)]" href="/coaches">← All coaches</Link></nav>
      <section className="mt-10 grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div>
          <div className="grid gap-7 sm:grid-cols-[300px_1fr] sm:items-start">
            <Image alt={`${coach.name}, ${coach.sports.join(" and ")} coach`} className="aspect-[3/2] w-full rounded-[2rem] object-cover" height={640} priority src={coach.photoPath} width={960} />
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-[var(--accent)]">{coach.sports.join(" · ")}</p>
              <h1 className="mt-2 text-4xl font-black sm:text-5xl">{coach.name}</h1>
              <p className="mt-3 text-xl font-bold">{coach.headline}</p>
              <div className="mt-4"><RatingStars rating={coach.rating} reviewCount={coach.reviewCount} /></div>
              <p className="mt-3 text-[var(--muted)]">{coach.locationLabel} · ${(coach.hourlyRateCents / 100).toFixed(0)} per session</p>
            </div>
          </div>
          <section className="mt-10 border-t border-[var(--line)] pt-8">
            <h2 className="text-2xl font-black">How {coach.name.split(" ")[0]} coaches</h2>
            <p className="mt-4 max-w-3xl text-lg leading-8 text-[var(--muted)]">{coach.bio}</p>
            <dl className="mt-6 grid gap-5 sm:grid-cols-3">
              <div><dt className="font-black">Specialties</dt><dd className="mt-2 text-[var(--muted)]">{coach.specialties.join(", ")}</dd></div>
              <div><dt className="font-black">Athlete levels</dt><dd className="mt-2 text-[var(--muted)]">{coach.levels.join(", ")}</dd></div>
              <div><dt className="font-black">Style</dt><dd className="mt-2 text-[var(--muted)]">{coach.coachingStyle}</dd></div>
            </dl>
          </section>
          <section className="mt-10 border-t border-[var(--line)] pt-8">
            <h2 className="text-2xl font-black">Athlete reviews</h2>
            {coach.reviews.length ? <ul className="mt-5 grid gap-4">{coach.reviews.map((review) => <li className="rounded-2xl bg-[var(--surface)] p-5" key={review.id}><p className="font-black">★ {review.rating}/5 · {review.athleteName}</p>{review.comment && <p className="mt-2 text-[var(--muted)]">{review.comment}</p>}</li>)}</ul> : <p className="mt-3 text-[var(--muted)]">No reviews yet. This coach is new to CoachConnect.</p>}
          </section>
        </div>
        <aside className="self-start rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[0_18px_45px_rgba(23,28,25,0.08)] lg:sticky lg:top-6">
          <h2 className="text-2xl font-black">Book a session</h2>
          <p className="mt-2 text-[var(--muted)]">Open times are shown in UTC.</p>
          <div className="mt-5">
            {!session?.user ? <Link className="inline-flex min-h-12 items-center rounded-xl bg-[var(--accent)] px-6 font-black text-white" data-interactive="button" href={`/auth/sign-in?callbackUrl=${encodeURIComponent(`/coaches/${coach.id}`)}`}>Sign in to book</Link> : session.user.role === "ATHLETE" ? <SlotPicker slots={coach.slots} /> : <p className="rounded-xl bg-[var(--background)] p-4 text-[var(--muted)]">Coach accounts cannot book sessions. Manage your own availability from the dashboard.</p>}
          </div>
        </aside>
      </section>
    </main>
  );
}
