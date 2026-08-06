"use client";

import { useActionState } from "react";
import type { TrainingPlan } from "@/src/features/ai/schemas";
import { generateTrainingPlanAction, type TrainingPlanState } from "./actions";

const initialState: TrainingPlanState = {};

export function TrainingPlanForm({ bookingId, defaultGoal }: { bookingId: string; defaultGoal: string }) {
  const [state, action, pending] = useActionState(generateTrainingPlanAction.bind(null, bookingId), initialState);
  return (
    <section className="mt-5 border-t border-[var(--line)] pt-5">
      <h4 className="text-lg font-black">Create your training plan</h4>
      <p className="mt-1 text-sm text-[var(--muted)]">Generate and save one structured practice guide for this booking.</p>
      <form action={action} className="mt-3 grid gap-3">
        <label className="grid gap-2 font-bold">Training goal
          <textarea className="min-h-24 rounded-xl border border-[var(--line)] bg-white p-3 font-normal" defaultValue={defaultGoal} maxLength={300} minLength={3} name="goal" required />
        </label>
        {state.error && <p aria-live="polite" className="rounded-xl bg-amber-50 p-3 font-semibold text-amber-900">{state.error}</p>}
        {state.success && <p aria-live="polite" className="rounded-xl bg-green-50 p-3 font-semibold text-green-900">{state.success}</p>}
        <button className="min-h-11 rounded-xl bg-[var(--accent)] px-4 font-black text-white disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Generating…" : "Generate plan"}
        </button>
      </form>
    </section>
  );
}

export function TrainingPlanView({ goal, plan }: { goal: string; plan: TrainingPlan | null }) {
  if (!plan) return <p className="mt-5 rounded-xl bg-amber-50 p-4 font-semibold text-amber-900">The saved training plan is unavailable.</p>;
  return (
    <section className="mt-5 border-t border-[var(--line)] pt-5">
      <p className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--accent)]">Saved training plan</p>
      <h4 className="mt-2 text-xl font-black">{plan.title}</h4>
      <p className="mt-2 text-[var(--muted)]">Goal: {goal}</p>
      <p className="mt-2">{plan.summary}</p>
      <div className="mt-4 grid gap-4">
        {plan.weeks.map((week) => (
          <section className="rounded-xl border border-[var(--line)] p-4" key={week.week}>
            <h5 className="font-black">Week {week.week}: {week.focus}</h5>
            <ul className="mt-3 grid gap-3">
              {week.sessions.map((session) => (
                <li key={`${week.week}-${session.name}`}>
                  <strong>{session.name}</strong> · {session.durationMinutes} minutes
                  <ul className="ml-5 mt-1 list-disc text-sm text-[var(--muted)]">
                    {session.activities.map((activity) => <li key={activity}>{activity}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <p className="mt-4 text-sm font-semibold text-[var(--muted)]">AI-generated practice guidance. Not medical advice; stop if you feel pain or unwell.</p>
    </section>
  );
}
