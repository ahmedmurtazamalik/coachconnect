"use client";

import { useActionState } from "react";
import { createAvailabilityAction, type AvailabilityState } from "./actions";

const initialState: AvailabilityState = {};

export function AvailabilityForm() {
  const [state, action, pending] = useActionState(createAvailabilityAction, initialState);
  return (
    <form action={action} className="grid gap-4 rounded-3xl border border-[#28323c] bg-[#161c22] p-6 shadow-md">
      <div>
        <h2 className="text-2xl font-black uppercase tracking-tight text-white font-heading">Publish availability</h2>
        <p className="mt-1 text-xs text-[#9da9b4]">For this demo, all times are entered and shown in UTC.</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">Starts at (UTC)
          <input className="min-h-[44px] rounded-xl border border-[#28323c] bg-[#0d1114] px-3 font-normal text-white focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors" name="startsAt" required type="datetime-local" />
        </label>
        <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">Ends at (UTC)
          <input className="min-h-[44px] rounded-xl border border-[#28323c] bg-[#0d1114] px-3 font-normal text-white focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors" name="endsAt" required type="datetime-local" />
        </label>
      </div>
      {state.error && <p aria-live="polite" className="rounded-xl border border-red-500/30 bg-red-950/40 p-3 font-semibold text-red-300 text-sm">{state.error}</p>}
      {state.success && <p aria-live="polite" className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-3 font-semibold text-emerald-300 text-sm">{state.success}</p>}
      <button className="min-h-[44px] justify-self-start rounded-full bg-[#e3fe00] px-6 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-[0_0_15px_rgba(227,254,0,0.15)] flex items-center justify-center gap-2 font-heading" disabled={pending} type="submit">
        {pending ? (
          <>
            <span className="h-3 w-3 rounded-full border-2 border-[#0d1114] border-t-transparent animate-spin"></span>
            Adding…
          </>
        ) : (
          "Add slot"
        )}
      </button>
    </form>
  );
}
