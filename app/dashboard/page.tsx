import Link from "next/link";
import { CoachProfileForm } from "@/src/components/coach-profile-form";
import { SiteHeader } from "@/src/components/site-header";
import { AvailabilityForm } from "@/src/features/availability/components";
import { AthleteProfileForm } from "@/src/features/athletes/components";
import { getAthleteProfileForEditing } from "@/src/features/athletes/queries";
import { deleteAvailabilityAction } from "@/src/features/availability/actions";
import { listCoachAvailability } from "@/src/features/availability/queries";
import { requireUser } from "@/src/features/auth/guards";
import { BookingCard } from "@/src/features/bookings/components";
import { listAthleteBookings, listCoachBookings } from "@/src/features/bookings/queries";
import { getCoachProfileForEditing, hasCoachProfile } from "@/src/features/coaches/queries";
import { AccountSettings } from "@/src/features/account/components";
import { cancelCoachProfileSetupAction } from "@/src/features/account/actions";

export const dynamic = "force-dynamic";

type DashboardProps = { searchParams?: Promise<{ requested?: string; notice?: string }> };

const utcFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

export default async function DashboardPage({ searchParams = Promise.resolve({}) }: DashboardProps = {}) {
  const [user, params] = await Promise.all([requireUser(), searchParams]);
  const isCoach = user.role === "COACH" || user.role === "DUAL";
  const isAthlete = user.role === "ATHLETE" || user.role === "DUAL";
  const athleteProfile = isAthlete ? await getAthleteProfileForEditing(user.id) : null;
  if (isAthlete && (!athleteProfile || !Number.isFinite(athleteProfile.latitude) || !Number.isFinite(athleteProfile.longitude))) {
    return <><SiteHeader user={user} /><main className="mx-auto min-h-screen max-w-5xl px-6 py-16"><p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Athlete onboarding</p><h1 className="mt-3 text-5xl font-black">Tell us what you’re training for</h1><AthleteProfileForm /><AccountSettings name={user.name ?? ""} role={user.role} onboarding /></main></>;
  }
  if (isCoach && !(await hasCoachProfile(user.id))) {
    return <><SiteHeader user={user} /><main className="mx-auto min-h-screen max-w-5xl px-6 py-16"><p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Coach onboarding</p><h1 className="mt-3 text-5xl font-black">Complete your public profile</h1>{user.role === "DUAL" && <form action={cancelCoachProfileSetupAction} className="mt-6"><button className="min-h-11 rounded-xl border border-[var(--line)] px-5 font-bold" type="submit">Cancel coach profile setup</button></form>}<CoachProfileForm /><AccountSettings name={user.name ?? ""} role={user.role} onboarding /></main></>;
  }

  const [athleteBookings, coachBookings, availability, coachProfile] = await Promise.all([
    isAthlete ? listAthleteBookings(user.id) : Promise.resolve([]),
    isCoach ? listCoachBookings(user.id) : Promise.resolve([]),
    isCoach ? listCoachAvailability(user.id) : Promise.resolve([]),
    isCoach ? getCoachProfileForEditing(user.id) : Promise.resolve(null),
  ]);

  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto min-h-screen max-w-6xl px-5 py-12 sm:px-8">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{user.role.toLowerCase()} dashboard</p>
        <div className="mt-3 flex flex-wrap items-end justify-between gap-4">
          <div><h1 className="text-4xl font-black sm:text-5xl">Welcome, {user.name}</h1><p className="mt-3 text-lg text-[var(--muted)]">{user.role === "ATHLETE" ? "Track your coaching sessions and goals." : "Publish availability and manage incoming sessions."}</p></div>
          <div className="flex flex-wrap gap-4">
            {isAthlete && <Link className="font-bold text-[var(--accent)] underline" href="/coaches">{athleteBookings.length ? "Find another coach" : "Find a coach"}</Link>}
            {isCoach && <Link className="font-bold text-[var(--accent)] underline" href={`/coaches/${user.id}`}>View public profile</Link>}
          </div>
        </div>
        {params.requested === "1" && <p className="mt-6 rounded-xl bg-emerald-50 p-4 font-bold text-emerald-900">Request sent. Your coach can now accept or decline it.</p>}
        {params.notice && <p aria-live="polite" className="mt-6 rounded-xl bg-[var(--surface)] p-4 font-bold text-[var(--foreground)]">{params.notice}</p>}

        {isCoach && (
          <section className="mt-10 grid gap-6 lg:grid-cols-2">
            <AvailabilityForm />
            <div className="rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-6">
              <h2 className="text-2xl font-black">Upcoming availability</h2>
              {availability.length ? <ul className="mt-4 grid gap-3">{availability.map((slot) => <li className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--background)] p-4" key={slot.id}><span className="font-semibold">{utcFormat.format(slot.startsAt)} UTC</span>{slot.isBooked ? <span className="font-bold text-[var(--accent)]">Booked</span> : slot.hasHistory ? <span className="font-bold text-emerald-800">Reopened</span> : <form action={deleteAvailabilityAction.bind(null, slot.id)}><button className="min-h-11 rounded-lg border border-[var(--foreground)] px-4 font-bold">Remove</button></form>}</li>)}</ul> : <p className="mt-4 text-[var(--muted)]">No future availability yet.</p>}
            </div>
          </section>
        )}

        {isCoach && coachProfile && (
          <details className="mt-8 rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-6">
            <summary className="cursor-pointer text-xl font-black">Edit public profile</summary>
            <CoachProfileForm profile={coachProfile} />
          </details>
        )}

        {isAthlete && !athleteProfile && <AthleteProfileForm />}
        {isAthlete && athleteProfile && (
          <details className="mt-8 rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-6">
            <summary className="cursor-pointer text-xl font-black">Edit athlete profile</summary>
            <AthleteProfileForm profile={athleteProfile} />
          </details>
        )}

        <AccountSettings name={user.name ?? ""} role={user.role} />
        {isAthlete && <section className="mt-10">
          <h2 className="text-3xl font-black">Your bookings</h2>
          {athleteBookings.length ? <div className="mt-5 grid gap-4 md:grid-cols-2">{athleteBookings.map((booking) => <BookingCard booking={booking} key={booking.id} role="ATHLETE" />)}</div> : <div className="mt-5 rounded-[1.5rem] border border-dashed border-[var(--line)] p-8 text-center text-[var(--muted)]">No bookings yet. Browse coaches to request an open time.</div>}
        </section>}
        {isCoach && <section className="mt-10">
          <h2 className="text-3xl font-black">Incoming requests and sessions</h2>
          {coachBookings.length ? <div className="mt-5 grid gap-4 md:grid-cols-2">{coachBookings.map((booking) => <BookingCard booking={booking} key={booking.id} role="COACH" />)}</div> : <div className="mt-5 rounded-[1.5rem] border border-dashed border-[var(--line)] p-8 text-center text-[var(--muted)]">No athletes have requested your open times yet.</div>}
        </section>}
      </main>
    </>
  );
}
