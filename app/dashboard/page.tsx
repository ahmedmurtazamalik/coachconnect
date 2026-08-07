import Link from "next/link";
import { CoachProfileForm } from "@/src/components/coach-profile-form";
import { PendingSubmitButton } from "@/src/components/pending-submit-button";
import { SiteHeader } from "@/src/components/site-header";
import { AvailabilityForm } from "@/src/features/availability/components";
import { deleteAvailabilityAction } from "@/src/features/availability/actions";
import { listCoachAvailability } from "@/src/features/availability/queries";
import { requireUser } from "@/src/features/auth/guards";
import { BookingCard } from "@/src/features/bookings/components";
import { listAthleteBookings, listCoachBookings } from "@/src/features/bookings/queries";
import { getCoachProfileForEditing, hasCoachProfile } from "@/src/features/coaches/queries";

export const dynamic = "force-dynamic";

type DashboardProps = { searchParams?: Promise<{ booked?: string; notice?: string }> };

const utcFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function DashboardPage({ searchParams = Promise.resolve({}) }: DashboardProps = {}) {
  const [user, params] = await Promise.all([requireUser(), searchParams]);
  const needsProfileCompletion = user.role === "COACH" && !(await hasCoachProfile(user.id));

  if (needsProfileCompletion) {
    return (
      <div className="min-h-screen bg-[#0d1114] text-white">
        <SiteHeader user={user} />
        <main className="mx-auto max-w-5xl px-6 py-16">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#e3fe00] font-heading">Coach onboarding</p>
          <h1 className="mt-3 text-4xl font-black uppercase tracking-tight text-white font-heading sm:text-5xl">Complete your public profile</h1>
          <CoachProfileForm />
        </main>
      </div>
    );
  }

  const bookings = user.role === "ATHLETE" ? await listAthleteBookings(user.id) : await listCoachBookings(user.id);
  const availability = user.role === "COACH" ? await listCoachAvailability(user.id) : [];
  const coachProfile = user.role === "COACH" ? await getCoachProfileForEditing(user.id) : null;

  return (
    <div className="min-h-screen bg-[#0d1114] text-white">
      <SiteHeader user={user} />
      <main className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[#e3fe00] font-heading">{user.role.toLowerCase()} dashboard</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4 border-b border-[#28323c] pb-6">
          <div>
            <h1 className="text-4xl font-black uppercase tracking-tight text-white font-heading sm:text-5xl">Welcome, {user.name}</h1>
            <p className="mt-2 text-base text-[#9da9b4]">{user.role === "ATHLETE" ? "Track your coaching sessions and goals." : "Publish availability and manage incoming sessions."}</p>
          </div>
          <Link className="min-h-[44px] inline-flex items-center text-xs font-black uppercase tracking-wider text-[#e3fe00] hover:underline" href={user.role === "ATHLETE" ? "/coaches" : `/coaches/${user.id}`}>
            {user.role === "ATHLETE" ? "Find another coach →" : "View public profile →"}
          </Link>
        </div>

        {params.booked === "1" && (
          <p className="mt-6 rounded-2xl border border-emerald-500/30 bg-emerald-950/40 p-4 font-bold text-emerald-300 text-sm">
            Booking confirmed. Your coach can now see it too.
          </p>
        )}
        {params.notice && (
          <p aria-live="polite" className="mt-6 rounded-2xl border border-[#28323c] bg-[#161c22] p-4 font-bold text-white text-sm">
            {params.notice}
          </p>
        )}

        {user.role === "COACH" && (
          <section className="mt-10 grid gap-6 lg:grid-cols-2">
            <AvailabilityForm />
            <div className="rounded-3xl border border-[#28323c] bg-[#161c22] p-6 shadow-md">
              <h2 className="text-2xl font-black uppercase tracking-tight text-white font-heading">Upcoming availability</h2>
              {availability.length ? (
                <ul className="mt-4 grid gap-3">
                  {availability.map((slot) => (
                    <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#28323c] bg-[#0d1114] p-4" key={slot.id}>
                      <span className="font-semibold text-sm text-white">{utcFormat.format(slot.startsAt)} UTC</span>
                      {slot.isBooked ? (
                        <span className="font-black text-xs uppercase tracking-wider text-[#e3fe00]">Booked</span>
                      ) : (
                        <form action={deleteAvailabilityAction.bind(null, slot.id)}>
                          <PendingSubmitButton
                            className="min-h-[44px] rounded-lg border border-[#28323c] bg-[#161c22] px-3 text-xs font-bold text-white transition-all hover:border-red-500/50 hover:text-red-400 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
                            idleLabel="Remove"
                            pendingLabel="Removing…"
                          />
                        </form>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-[#9da9b4]">No future availability published.</p>
              )}
            </div>
          </section>
        )}

        {user.role === "COACH" && coachProfile && (
          <details className="mt-8 rounded-3xl border border-[#28323c] bg-[#161c22] p-6 shadow-md">
            <summary className="cursor-pointer text-xl font-black uppercase tracking-tight text-white font-heading hover:text-[#e3fe00] transition-colors">Edit public profile</summary>
            <CoachProfileForm profile={coachProfile} />
          </details>
        )}

        <section className="mt-12">
          <h2 className="text-3xl font-black uppercase tracking-tight text-white font-heading">{user.role === "ATHLETE" ? "Your bookings" : "Incoming bookings"}</h2>
          {bookings.length ? (
            <div className="mt-6 grid gap-6 md:grid-cols-2">
              {bookings.map((booking) => <BookingCard booking={booking} key={booking.id} role={user.role} />)}
            </div>
          ) : (
            <div className="mt-6 rounded-3xl border border-dashed border-[#28323c] bg-[#161c22] p-10 text-center text-[#9da9b4] text-sm">
              {user.role === "ATHLETE" ? "No bookings yet. Browse coaches to reserve an open time." : "No athletes have booked your open times yet."}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
