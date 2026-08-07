"use client";

import { useActionState } from "react";
import type { TrainingPlan } from "@/src/features/ai/schemas";
import { generateTrainingPlanAction, type TrainingPlanState } from "./actions";

const initialState: TrainingPlanState = {};
export function TrainingPlanForm({ bookingId, defaultGoal, regenerating = false }: { bookingId: string; defaultGoal: string; regenerating?: boolean }) {
  const boundAction = generateTrainingPlanAction.bind(null, bookingId);
  const [state, action, pending] = useActionState(boundAction, initialState);
  return (
    <section className="mt-5 border-t border-[#28323c] pt-5">
      <h4 className="text-lg font-black uppercase tracking-tight text-white font-heading">{regenerating ? "Regenerate training plan" : "Create your training plan"}</h4>
      <p className="mt-1 text-xs text-[#9da9b4]">
        {regenerating ? "Generate a replacement while keeping one saved plan for this booking." : "Generate and save one structured practice guide for this booking."}
      </p>
      <form action={action} className="mt-3 grid gap-3">
        <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">Training goal
          <textarea className="min-h-24 rounded-xl border border-[#28323c] bg-[#0d1114] p-3 font-normal text-white placeholder-[#9da9b4] focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors" defaultValue={defaultGoal} maxLength={300} minLength={10} name="goal" required />
        </label>
        {state.error && <p aria-live="polite" className="rounded-xl border border-amber-500/30 bg-amber-950/40 p-3 font-semibold text-amber-300 text-sm">{state.error}</p>}
        {state.success && <p aria-live="polite" className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-3 font-semibold text-emerald-300 text-sm">{state.success}</p>}
        <button className="min-h-[44px] rounded-full bg-[#e3fe00] px-5 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-[0_0_15px_rgba(227,254,0,0.15)] flex items-center justify-center gap-2 font-heading" disabled={pending} type="submit">
          {pending ? (
            <>
              <span className="h-3 w-3 rounded-full border-2 border-[#0d1114] border-t-transparent animate-spin"></span>
              {regenerating ? "Regenerating…" : "Generating…"}
            </>
          ) : (
            regenerating ? "Regenerate plan" : "Generate plan"
          )}
        </button>
      </form>
    </section>
  );
}

export function TrainingPlanView({ goal, plan }: { goal: string; plan: TrainingPlan | null }) {
  if (!plan) return <p className="mt-5 rounded-xl border border-amber-500/30 bg-amber-950/40 p-4 font-semibold text-amber-300 text-sm">The saved training plan is unavailable.</p>;
  return (
    <section className="mt-5 border-t border-[#28323c] pt-5">
      <p className="text-xs font-black uppercase tracking-[0.14em] text-[#e3fe00] font-heading">Saved training plan</p>
      <h4 className="mt-1 text-xl font-black uppercase tracking-tight text-white font-heading">{plan.title}</h4>
      <p className="mt-2 text-xs font-semibold text-[#9da9b4]">Goal: {goal}</p>
      <p className="mt-2 text-sm leading-relaxed text-[#cbd5e1]">{plan.summary}</p>
      <div className="mt-4 grid gap-4">
        {plan.weeks.map((week) => (
          <section className="rounded-xl border border-[#28323c] bg-[#0d1114] p-4" key={week.week}>
            <h5 className="font-black text-sm uppercase tracking-wider text-[#e3fe00] font-heading">Week {week.week}: {week.focus}</h5>
            <ul className="mt-3 grid gap-3">
              {week.sessions.map((session) => (
                <li key={`${week.week}-${session.name}`} className="text-sm text-white">
                  <strong className="text-white">{session.name}</strong> · <span className="text-[#9da9b4]">{session.durationMinutes} minutes</span>
                  <ul className="ml-5 mt-1 list-disc text-xs text-[#9da9b4]">
                    {session.activities.map((activity) => <li key={activity}>{activity}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-xs font-semibold text-[#9da9b4]">General training guidance only; not medical advice.</p>
    </section>
  );
}
