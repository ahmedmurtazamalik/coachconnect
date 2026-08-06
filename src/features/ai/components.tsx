"use client";

import { useActionState } from "react";
import { naturalLanguageCoachSearchAction, type AiSearchState } from "./actions";

const initialState: AiSearchState = {};

export function AiCoachSearchForm() {
  const [state, action, pending] = useActionState(naturalLanguageCoachSearchAction, initialState);
  return (
    <section className="mt-5 rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-5">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-[var(--accent)]">AI-assisted search</p>
        <h2 className="mt-2 text-2xl font-black">Describe the coach you need</h2>
        <p className="mt-2 text-[var(--muted)]">We translate your description into ordinary filters, then search real CoachConnect profiles.</p>
      </div>
      <form action={action} className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
        <label className="grid gap-2 font-bold">What are you working toward?
          <input className="min-h-11 rounded-xl border border-[var(--line)] bg-white px-4 font-normal" maxLength={250} minLength={3} name="prompt" placeholder="A patient beginner running coach for my first 5K" required />
        </label>
        <button className="min-h-11 self-end rounded-xl bg-[var(--accent)] px-6 font-bold text-white disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Translating…" : "Search with AI"}
        </button>
      </form>
      {state.error && <p aria-live="polite" className="mt-3 rounded-xl bg-amber-50 p-3 font-semibold text-amber-900">{state.error}</p>}
    </section>
  );
}
