"use client";

import { useActionState } from "react";
import Image from "next/image";
import Link from "next/link";
import { coachLevels, coachSports } from "@/src/features/coaches/schemas";
import { completeAthleteProfileAction, type AthleteProfileState } from "./actions";
import type { AthleteProfileInput } from "./schemas";
import { LocationPicker } from "@/src/components/location-map";

const fieldClass = "mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 transition-shadow focus:border-[var(--accent)] focus:shadow-[0_0_0_4px_rgba(13,107,79,0.1)]";

type AthleteProfileFormValue = Partial<Omit<AthleteProfileInput, "latitude" | "longitude">> & { latitude?: number | null; longitude?: number | null };

export function AthleteProfileForm({ profile }: { profile?: AthleteProfileFormValue }) {
  const [state, action, pending] = useActionState(completeAthleteProfileAction, {} as AthleteProfileState);
  const editing = Boolean(profile);

  return (
    <section className="mt-8 rounded-[2rem] border border-[var(--line)] bg-white p-6 shadow-[0_20px_50px_rgba(13,107,79,0.08)] sm:p-8">
      <p className="eyebrow">Public athlete identity</p>
      <h2 className="mt-4 text-3xl font-extrabold tracking-[-0.045em]">{editing ? "Edit your athlete profile" : "Create your athlete profile"}</h2>
      <p className="mt-3 max-w-2xl leading-7 text-[var(--muted)]">Give coaches and other athletes helpful context about who you are and what you are training toward.</p>
      <form action={action} className="mt-7 grid gap-5">
        <label className="block text-sm font-extrabold">About you<textarea className={fieldClass} defaultValue={profile?.bio} maxLength={1000} minLength={30} name="bio" required rows={5} /></label>
        <fieldset className="space-y-2">
          <legend className="text-sm font-extrabold">Sports</legend>
          <div className="flex flex-wrap gap-4">{coachSports.map((sport) => <label className="flex min-h-11 items-center gap-2 font-semibold" key={sport}><input defaultChecked={profile?.sports?.includes(sport)} name="sports" type="checkbox" value={sport} />{sport}</label>)}</div>
        </fieldset>
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-extrabold">Experience level<select className={fieldClass} defaultValue={profile?.experienceLevel ?? "Beginner"} name="experienceLevel" required>{coachLevels.map((level) => <option key={level} value={level}>{level}</option>)}</select></label>
          <label className="block text-sm font-extrabold">Location<input className={fieldClass} defaultValue={profile?.locationLabel} maxLength={100} minLength={2} name="locationLabel" required /></label>
        </div>
        <LocationPicker latitude={profile?.latitude} longitude={profile?.longitude} />
        <label className="block text-sm font-extrabold">Training goals<textarea className={fieldClass} defaultValue={profile?.goals} maxLength={300} minLength={10} name="goals" required rows={3} /></label>
        <label className="block text-sm font-extrabold">Profile photo <span className="font-medium text-[var(--muted)]">(optional, PNG/JPEG/WebP up to 750 KiB)</span><input accept="image/png,image/jpeg,image/webp" className={`${fieldClass} file:mr-4 file:rounded-full file:border-0 file:bg-[var(--mint)] file:px-4 file:py-2 file:font-bold file:text-[var(--accent-strong)] file:transition file:hover:scale-105 file:hover:bg-[var(--accent)] file:hover:text-white file:active:scale-95`} name="profilePhoto" type="file" /></label>
        {state.error ? <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800" role="alert">{state.error}</p> : null}
        <button className="min-h-12 w-fit rounded-full bg-[var(--accent)] px-7 font-extrabold text-white disabled:opacity-60" disabled={pending}>{pending ? "Saving…" : editing ? "Update athlete profile" : "Save athlete profile"}</button>
      </form>
    </section>
  );
}

export function ReviewAthleteLink({ athleteId, athleteName, available, photoPath }: { athleteId: string; athleteName: string; available: boolean; photoPath: string | null }) {
  if (!available) return <p className="font-extrabold text-[var(--muted)]">Athlete profile no longer available</p>;
  return (
    <Link className="group inline-flex min-h-11 items-center gap-3 rounded-full pr-3 font-extrabold text-[var(--foreground)]" data-interactive="nav" href={`/athletes/${athleteId}`}>
      {photoPath ? <Image alt="" aria-hidden="true" className="h-10 w-10 rounded-full object-cover" height={40} src={photoPath} width={40} /> : <span aria-hidden="true" className="grid h-10 w-10 place-items-center rounded-full bg-[var(--mint)] text-sm text-[var(--accent-strong)]">{athleteName.slice(0, 1).toUpperCase()}</span>}
      <span className="underline decoration-2 underline-offset-4 transition-colors group-hover:text-[var(--accent)]">{athleteName}</span>
    </Link>
  );
}
