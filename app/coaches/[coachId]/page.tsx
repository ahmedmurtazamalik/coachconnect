import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getServerSession } from "next-auth";
import { SiteHeader } from "@/src/components/site-header";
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

  const headerUser = session?.user ? { name: session.user.name, role: session.user.role } : undefined;

  return (
    <div className="min-h-screen bg-[#0d1114] text-white">
      <SiteHeader user={headerUser} />
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-6">
          <Link className="min-h-[44px] inline-flex items-center text-xs font-black uppercase tracking-wider text-[#e3fe00] hover:underline" href="/coaches">
            ← All coaches
          </Link>
        </nav>
        <section className="grid gap-8 lg:grid-cols-[2fr_1fr]">
          <div>
            <div className="grid gap-7 sm:grid-cols-[300px_1fr] sm:items-start rounded-3xl border border-[#28323c] bg-[#161c22] p-6 shadow-xl">
              <Image
                alt={`${coach.name}, ${coach.sports.join(" and ")} coach`}
                className="aspect-[3/2] w-full rounded-2xl object-cover border border-[#28323c]"
                height={640}
                priority
                src={coach.photoPath}
                width={960}
              />
              <div>
                <p className="text-xs font-black uppercase tracking-[0.16em] text-[#e3fe00] font-heading">{coach.sports.join(" · ")}</p>
                <h1 className="mt-2 text-4xl font-black uppercase tracking-tight text-white font-heading sm:text-5xl">{coach.name}</h1>
                <p className="mt-3 text-lg font-bold text-[#cbd5e1]">{coach.headline}</p>
                <div className="mt-4">
                  <RatingStars rating={coach.rating} reviewCount={coach.reviewCount} />
                </div>
                <p className="mt-4 text-xs font-semibold text-[#9da9b4] border-t border-[#28323c] pt-3">
                  📍 {coach.locationLabel} · <strong className="text-white text-sm font-black">${(coach.hourlyRateCents / 100).toFixed(0)}</strong> per session
                </p>
              </div>
            </div>

            <section className="mt-10 rounded-3xl border border-[#28323c] bg-[#161c22] p-8">
              <h2 className="text-2xl font-black uppercase tracking-tight text-white font-heading">How {coach.name.split(" ")[0]} coaches</h2>
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-[#cbd5e1]">{coach.bio}</p>
              <dl className="mt-8 grid gap-6 sm:grid-cols-3 border-t border-[#28323c] pt-6">
                <div>
                  <dt className="text-xs font-black uppercase tracking-wider text-[#e3fe00] font-heading">Specialties</dt>
                  <dd className="mt-2 text-sm font-semibold text-white">{coach.specialties.join(", ")}</dd>
                </div>
                <div>
                  <dt className="text-xs font-black uppercase tracking-wider text-[#e3fe00] font-heading">Athlete levels</dt>
                  <dd className="mt-2 text-sm font-semibold text-white">{coach.levels.join(", ")}</dd>
                </div>
                <div>
                  <dt className="text-xs font-black uppercase tracking-wider text-[#e3fe00] font-heading">Style</dt>
                  <dd className="mt-2 text-sm font-semibold text-white">{coach.coachingStyle}</dd>
                </div>
              </dl>
            </section>

            <section className="mt-10 rounded-3xl border border-[#28323c] bg-[#161c22] p-8">
              <h2 className="text-2xl font-black uppercase tracking-tight text-white font-heading">Athlete reviews</h2>
              {coach.reviews.length ? (
                <ul className="mt-6 grid gap-4">
                  {coach.reviews.map((review) => (
                    <li className="rounded-2xl border border-[#28323c] bg-[#0d1114] p-5" key={review.id}>
                      <p className="font-black text-sm text-[#e3fe00]">★ {review.rating}/5 · <span className="text-white font-bold">{review.athleteName}</span></p>
                      {review.comment && <p className="mt-2 text-sm leading-relaxed text-[#9da9b4]">{review.comment}</p>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 text-sm text-[#9da9b4]">No reviews yet. This coach is new to CoachConnect.</p>
              )}
            </section>
          </div>

          <aside className="self-start rounded-3xl border border-[#28323c] bg-[#161c22] p-6 shadow-xl lg:sticky lg:top-24">
            <h2 className="text-2xl font-black uppercase tracking-tight text-white font-heading">Book a session</h2>
            <p className="mt-2 text-xs text-[#9da9b4]">Open times are shown in UTC.</p>
            <div className="mt-6">
              {!session?.user ? (
                <Link
                  className="min-h-[48px] w-full inline-flex items-center justify-center rounded-full bg-[#e3fe00] px-6 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 shadow-[0_0_15px_rgba(227,254,0,0.15)] font-heading"
                  href={`/auth/sign-in?callbackUrl=${encodeURIComponent(`/coaches/${coach.id}`)}`}
                >
                  Sign in to book →
                </Link>
              ) : session.user.role === "ATHLETE" ? (
                <SlotPicker slots={coach.slots} />
              ) : (
                <p className="rounded-xl border border-[#28323c] bg-[#0d1114] p-4 text-xs font-semibold text-[#9da9b4]">
                  Coach accounts cannot book sessions. Manage your own availability from the dashboard.
                </p>
              )}
            </div>
          </aside>
        </section>
      </main>
    </div>
  );
}
