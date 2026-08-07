"use client";

import { useActionState } from "react";
import { createReviewAction, type ReviewState } from "./actions";

const initialState: ReviewState = {};

export function ReviewForm({ bookingId }: { bookingId: string }) {
  const [state, action, pending] = useActionState(createReviewAction.bind(null, bookingId), initialState);

  return (
    <section className="mt-5 border-t border-[var(--line)] pt-5">
      <h4 className="text-lg font-black">Review this session</h4>
      <form action={action} className="mt-3 grid gap-3">
        <label className="grid gap-2 font-bold">
          Rating
          <select className="min-h-11 rounded-xl border border-[var(--line)] bg-white px-3 font-normal" defaultValue="5" name="rating" required>
            <option value="5">5 — Excellent</option>
            <option value="4">4 — Very good</option>
            <option value="3">3 — Good</option>
            <option value="2">2 — Fair</option>
            <option value="1">1 — Poor</option>
          </select>
        </label>
        <label className="grid gap-2 font-bold">
          Comment <span className="font-normal text-[var(--muted)]">(optional)</span>
          <textarea className="min-h-24 rounded-xl border border-[var(--line)] bg-white p-3 font-normal" maxLength={1000} name="comment" placeholder="What stood out about this session?" />
        </label>
        {state.error && <p aria-live="polite" className="rounded-xl bg-red-50 p-3 font-semibold text-red-800">{state.error}</p>}
        {state.success && <p aria-live="polite" className="rounded-xl bg-green-50 p-3 font-semibold text-green-900">{state.success}</p>}
        <button className="min-h-11 rounded-xl bg-[var(--accent)] px-4 font-black text-white disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Publishing…" : "Submit review"}
        </button>
      </form>
    </section>
  );
}
