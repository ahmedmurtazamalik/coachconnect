"use client";

import { useActionState } from "react";
import { createReviewAction, type ReviewState } from "./actions";

const initialState: ReviewState = {};

export function ReviewForm({ bookingId }: { bookingId: string }) {
  const [state, action, pending] = useActionState(createReviewAction.bind(null, bookingId), initialState);

  return (
    <section className="mt-5 border-t border-[#28323c] pt-5">
      <h4 className="text-lg font-black uppercase tracking-tight text-white font-heading">Review this session</h4>
      <form action={action} className="mt-3 grid gap-3">
        <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">
          Rating
          <select className="min-h-[44px] rounded-xl border border-[#28323c] bg-[#0d1114] px-3 font-normal text-white focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors cursor-pointer" defaultValue="5" name="rating" required>
            <option value="5" className="bg-[#161c22]">5 — Excellent</option>
            <option value="4" className="bg-[#161c22]">4 — Very good</option>
            <option value="3" className="bg-[#161c22]">3 — Good</option>
            <option value="2" className="bg-[#161c22]">2 — Fair</option>
            <option value="1" className="bg-[#161c22]">1 — Poor</option>
          </select>
        </label>
        <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">
          Comment <span className="font-normal text-[#9da9b4] text-lowercase">(optional)</span>
          <textarea className="min-h-24 rounded-xl border border-[#28323c] bg-[#0d1114] p-3 font-normal text-white placeholder-[#9da9b4] focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors" maxLength={1000} name="comment" placeholder="What stood out about this session?" />
        </label>
        {state.error && <p aria-live="polite" className="rounded-xl border border-red-500/30 bg-red-950/40 p-3 font-semibold text-red-300 text-sm">{state.error}</p>}
        {state.success && <p aria-live="polite" className="rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-3 font-semibold text-emerald-300 text-sm">{state.success}</p>}
        <button className="min-h-[44px] rounded-full bg-[#e3fe00] px-5 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-[0_0_15px_rgba(227,254,0,0.15)] flex items-center justify-center gap-2 font-heading" disabled={pending} type="submit">
          {pending ? (
            <>
              <span className="h-3 w-3 rounded-full border-2 border-[#0d1114] border-t-transparent animate-spin"></span>
              Publishing…
            </>
          ) : (
            "Submit review"
          )}
        </button>
      </form>
    </section>
  );
}
