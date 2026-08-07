"use client";

import { useActionState } from "react";
import { createAvailabilityAction, type AvailabilityState } from "./actions";

const initialState: AvailabilityState = {};

export function AvailabilityForm() {
  const [state, action, pending] = useActionState(createAvailabilityAction, initialState);
  return (
    <form action={action} className="grid gap-4 rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-6">
      <div>
        <h2 className="text-2xl font-black">Publish availability</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">For this demo, all times are entered and shown in UTC.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 font-bold">Starts at (UTC)
          <input className="min-h-11 rounded-xl border border-[var(--line)] bg-white px-3 font-normal" name="startsAt" required type="datetime-local" />
        </label>
        <label className="grid gap-2 font-bold">Ends at (UTC)
          <input className="min-h-11 rounded-xl border border-[var(--line)] bg-white px-3 font-normal" name="endsAt" required type="datetime-local" />
        </label>
      </div>
      {state.error && <p aria-live="polite" className="rounded-xl bg-red-50 p-3 font-semibold text-red-800">{state.error}</p>}
      {state.success && <p aria-live="polite" className="rounded-xl bg-emerald-50 p-3 font-semibold text-emerald-900">{state.success}</p>}
      <button className="min-h-11 justify-self-start rounded-xl bg-[var(--accent)] px-6 font-bold text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Adding…" : "Add slot"}</button>
    </form>
  );
}
