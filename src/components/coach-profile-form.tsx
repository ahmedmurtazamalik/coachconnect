"use client";

import { useActionState } from "react";
import { completeCoachProfileAction, type CoachProfileState } from "@/src/features/coaches/actions";
import { coachLevels, coachSports, type CoachProfileInput } from "@/src/features/coaches/schemas";

const fieldClass = "mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3";

export function CoachProfileForm({ profile }: { profile?: CoachProfileInput }) {
  const initialState: CoachProfileState = {};
  const [state, action, pending] = useActionState(completeCoachProfileAction, initialState);
  const editing = Boolean(profile);

  return (
    <section className="mt-10 max-w-2xl rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
      <h2 className="text-2xl font-black">{editing ? "Edit your coach profile" : "Complete your coach profile"}</h2>
      <p className="mt-2 text-[var(--muted)]">{editing ? "Keep the details athletes use to choose you accurate and current." : "Add the essentials athletes need before your profile can appear in the marketplace."}</p>
      <form action={action} className="mt-6 space-y-5">
        <label className="block text-sm font-bold">Headline<input className={fieldClass} defaultValue={profile?.headline} maxLength={120} minLength={10} name="headline" required /></label>
        <label className="block text-sm font-bold">Bio<textarea className={fieldClass} defaultValue={profile?.bio} maxLength={1200} minLength={30} name="bio" required rows={5} /></label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-bold">Sports</legend>
          <div className="flex flex-wrap gap-4">{coachSports.map((sport) => <label className="flex min-h-11 items-center gap-2" key={sport}><input defaultChecked={profile?.sports.includes(sport)} name="sports" type="checkbox" value={sport} />{sport}</label>)}</div>
        </fieldset>
        <label className="block text-sm font-bold">Specialties<input className={fieldClass} defaultValue={profile?.specialties.join(", ")} name="specialties" placeholder="Shooting form, ball handling" required /></label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-bold">Levels</legend>
          <div className="flex flex-wrap gap-4">{coachLevels.map((level) => <label className="flex min-h-11 items-center gap-2" key={level}><input defaultChecked={profile?.levels.includes(level)} name="levels" type="checkbox" value={level} />{level}</label>)}</div>
        </fieldset>
        <label className="block text-sm font-bold">Coaching style<input className={fieldClass} defaultValue={profile?.coachingStyle} maxLength={100} name="coachingStyle" placeholder="Patient and technical" required /></label>
        <label className="block text-sm font-bold">Hourly rate in dollars<input className={fieldClass} defaultValue={profile ? profile.hourlyRateCents / 100 : undefined} max="500" min="10" name="hourlyRateDollars" required step="1" type="number" /></label>
        <label className="block text-sm font-bold">Location<input className={fieldClass} defaultValue={profile?.locationLabel} maxLength={100} name="locationLabel" required /></label>
        <label className="block text-sm font-bold">Profile photo <span className="font-normal text-[var(--muted)]">(optional, PNG/JPEG/WebP up to 750 KiB)</span><input accept="image/png,image/jpeg,image/webp" className={`${fieldClass} file:mr-4 file:rounded-full file:border-0 file:bg-[var(--mint)] file:px-4 file:py-2 file:font-bold file:text-[var(--accent-strong)]`} name="profilePhoto" type="file" /></label>
        {state.error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{state.error}</p> : null}
        <button className="min-h-11 rounded-full bg-[var(--accent)] px-6 font-bold text-white disabled:opacity-60" disabled={pending}>{pending ? "Saving…" : editing ? "Update profile" : "Save profile"}</button>
      </form>
    </section>
  );
}
