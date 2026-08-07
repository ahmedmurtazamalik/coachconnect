"use client";

import { useActionState } from "react";
import { completeCoachProfileAction, type CoachProfileState } from "@/src/features/coaches/actions";
import { coachLevels, coachSports, type CoachProfileInput } from "@/src/features/coaches/schemas";

const fieldClass = "mt-2 w-full min-h-[44px] rounded-xl border border-[#28323c] bg-[#0d1114] px-4 py-3 text-white placeholder-[#9da9b4] focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] font-normal transition-colors";

export function CoachProfileForm({ profile }: { profile?: CoachProfileInput }) {
  const initialState: CoachProfileState = {};
  const [state, action, pending] = useActionState(completeCoachProfileAction, initialState);
  const editing = Boolean(profile);

  return (
    <section className="mt-8 max-w-2xl rounded-3xl border border-[#28323c] bg-[#161c22] p-6 sm:p-8 shadow-xl">
      <h2 className="text-2xl font-black uppercase tracking-tight text-white font-heading">{editing ? "Edit your coach profile" : "Complete your coach profile"}</h2>
      <p className="mt-2 text-sm text-[#9da9b4]">{editing ? "Keep the details athletes use to choose you accurate and current." : "Add the essentials athletes need before your profile can appear in the marketplace."}</p>
      <form action={action} className="mt-6 space-y-5">
        <label className="block text-xs font-black uppercase tracking-wider text-white">Headline<input className={fieldClass} defaultValue={profile?.headline} maxLength={120} minLength={10} name="headline" required /></label>
        <label className="block text-xs font-black uppercase tracking-wider text-white">Bio<textarea className={fieldClass} defaultValue={profile?.bio} maxLength={1200} minLength={30} name="bio" required rows={5} /></label>

        <fieldset aria-label="Sports" className="space-y-2 border-t border-[#28323c] pt-4">
          <legend className="text-xs font-black uppercase tracking-wider text-[#e3fe00] font-heading">Sports</legend>
          <div className="flex flex-wrap gap-4 pt-1">{coachSports.map((sport) => <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-bold text-white" key={sport}><input className="accent-[#e3fe00] h-4 w-4" defaultChecked={profile?.sports.includes(sport)} name="sports" type="checkbox" value={sport} />{sport}</label>)}</div>
        </fieldset>

        <label className="block text-xs font-black uppercase tracking-wider text-white">Specialties<input className={fieldClass} defaultValue={profile?.specialties.join(", ")} name="specialties" placeholder="Shooting form, ball handling" required /></label>

        <fieldset aria-label="Levels" className="space-y-2 border-t border-[#28323c] pt-4">
          <legend className="text-xs font-black uppercase tracking-wider text-[#e3fe00] font-heading">Levels</legend>
          <div className="flex flex-wrap gap-4 pt-1">{coachLevels.map((level) => <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-bold text-white" key={level}><input className="accent-[#e3fe00] h-4 w-4" defaultChecked={profile?.levels.includes(level)} name="levels" type="checkbox" value={level} />{level}</label>)}</div>
        </fieldset>

        <label className="block text-xs font-black uppercase tracking-wider text-white">Coaching style<input className={fieldClass} defaultValue={profile?.coachingStyle} maxLength={100} name="coachingStyle" placeholder="Patient and technical" required /></label>
        <label className="block text-xs font-black uppercase tracking-wider text-white">Hourly rate in dollars<input className={fieldClass} defaultValue={profile ? profile.hourlyRateCents / 100 : undefined} max="500" min="10" name="hourlyRateDollars" required step="1" type="number" /></label>
        <label className="block text-xs font-black uppercase tracking-wider text-white">Location<input className={fieldClass} defaultValue={profile?.locationLabel} maxLength={100} name="locationLabel" required /></label>
        <label className="block text-xs font-black uppercase tracking-wider text-white">Profile photo<select className={`${fieldClass} cursor-pointer`} defaultValue={profile?.photoPath ?? "/coaches/coach-01.jpg"} name="photoPath">{Array.from({ length: 12 }, (_, index) => { const value = `/coaches/coach-${String(index + 1).padStart(2, "0")}.jpg`; return <option className="bg-[#161c22] text-white" key={value} value={value}>Photo {index + 1}</option>; })}</select></label>

        {state.error ? <p className="rounded-xl border border-red-500/30 bg-red-950/40 p-3 text-sm font-semibold text-red-300" role="alert">{state.error}</p> : null}

        <button className="min-h-[48px] rounded-full bg-[#e3fe00] px-8 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-[0_0_20px_rgba(227,254,0,0.15)] flex items-center justify-center gap-2 font-heading" disabled={pending}>
          {pending ? (
            <>
              <span className="h-3 w-3 rounded-full border-2 border-[#0d1114] border-t-transparent animate-spin"></span>
              Saving…
            </>
          ) : (
            editing ? "Update profile" : "Save profile"
          )}
        </button>
      </form>
    </section>
  );
}
