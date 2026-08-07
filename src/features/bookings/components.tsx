"use client";

import Link from "next/link";
import { useActionState } from "react";
import { ReviewForm } from "@/src/features/reviews/components";
import { TrainingPlanForm, TrainingPlanView } from "@/src/features/training-plans/components";
import { cancelBookingAction, completeBookingAction, reserveBookingAction, type BookingState } from "./actions";
import type { DashboardBooking } from "./queries";

const initialState: BookingState = {};

function formatSlot(startsAt: Date, endsAt: Date) {
  const formatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
  return `${formatter.format(new Date(startsAt))}–${new Intl.DateTimeFormat("en-US", { timeStyle: "short", timeZone: "UTC" }).format(new Date(endsAt))} UTC`;
}

export function SlotPicker({ slots }: { slots: Array<{ id: string; startsAt: Date; endsAt: Date }> }) {
  const [state, action, pending] = useActionState(reserveBookingAction, initialState);
  if (!slots.length) return <p className="rounded-xl bg-[var(--background)] p-4 text-[var(--muted)]">No open sessions right now. Check back soon.</p>;

  return (
    <form action={action} className="grid gap-4">
      <fieldset className="grid gap-3">
        <legend className="font-black">Choose an open session</legend>
        {slots.map((slot, index) => (
          <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-[var(--line)] bg-white p-3" key={slot.id}>
            <input defaultChecked={index === 0} name="slotId" required type="radio" value={slot.id} />
            <span className="font-semibold">{formatSlot(slot.startsAt, slot.endsAt)}</span>
          </label>
        ))}
      </fieldset>
      <label className="grid gap-2 font-bold">What would you like to work on? <span className="font-normal text-[var(--muted)]">(optional)</span>
        <textarea className="min-h-24 rounded-xl border border-[var(--line)] bg-white p-3 font-normal" maxLength={500} name="goal" placeholder="Share a concise goal with your coach." />
      </label>
      {state.error && <p aria-live="polite" className="rounded-xl bg-red-50 p-3 font-semibold text-red-800">{state.error}</p>}
      <button className="min-h-12 rounded-xl bg-[var(--accent)] px-6 font-black text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Confirming…" : "Confirm booking"}</button>
    </form>
  );
}

export function BookingCard({ booking, role }: { booking: DashboardBooking; role: "ATHLETE" | "COACH" }) {
  const action = role === "ATHLETE" ? cancelBookingAction.bind(null, booking.id) : completeBookingAction.bind(null, booking.id);
  return (
    <article className="rounded-[1.25rem] border border-[var(--line)] bg-[var(--surface)] p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-bold uppercase tracking-[0.12em] text-[var(--accent)]">{booking.status}</p>
          <h3 className="mt-1 text-xl font-black">{role === "ATHLETE" ? "With" : "Athlete"}: {booking.otherPartyName}</h3>
        </div>
        {role === "ATHLETE" && <Link className="font-bold text-[var(--accent)] underline" href={`/coaches/${booking.coachId}`}>Coach profile</Link>}
      </div>
      <p className="mt-3 font-semibold">{formatSlot(booking.startsAt, booking.endsAt)}</p>
      {booking.goal && <p className="mt-2 text-[var(--muted)]">Goal: {booking.goal}</p>}
      {booking.status === "CONFIRMED" && (
        <form action={action} className="mt-4">
          <button className="min-h-11 rounded-xl border border-[var(--foreground)] px-4 font-bold" type="submit">{role === "ATHLETE" ? "Cancel booking" : "Mark completed"}</button>
        </form>
      )}
      {role === "ATHLETE" && booking.status === "COMPLETED" && (
        booking.review
          ? <p className="mt-5 border-t border-[var(--line)] pt-5 font-semibold">Your review: ★ {booking.review.rating}/5{booking.review.comment ? ` — ${booking.review.comment}` : ""}</p>
          : <ReviewForm bookingId={booking.id} />
      )}
      {role === "ATHLETE" && (
        <>
          {booking.trainingPlan && <TrainingPlanView goal={booking.trainingPlan.goal} plan={booking.trainingPlan.plan} />}
          <TrainingPlanForm
            bookingId={booking.id}
            defaultGoal={booking.trainingPlan?.goal ?? booking.goal ?? ""}
            regenerating={Boolean(booking.trainingPlan)}
          />
        </>
      )}
    </article>
  );
}
