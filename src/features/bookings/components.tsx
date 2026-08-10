"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ReviewForm } from "@/src/features/reviews/components";
import { TrainingPlanForm, TrainingPlanView } from "@/src/features/training-plans/components";
import { cancelBookingAction, cancelByCoachAction, completeBookingAction, reserveBookingAction, respondToBookingAction, type BookingState } from "./actions";
import type { DashboardBooking } from "./queries";

const initialState: BookingState = {};

function formatSlot(startsAt: Date, endsAt: Date) {
  const formatter = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });
  return `${formatter.format(new Date(startsAt))}–${new Intl.DateTimeFormat("en-US", { timeStyle: "short", timeZone: "UTC" }).format(new Date(endsAt))} UTC`;
}

export function SlotPicker({ slots }: { slots: Array<{ id: string; startsAt: Date; endsAt: Date }> }) {
  const [state, action, pending] = useActionState(reserveBookingAction, initialState);
  const [billingSaved, setBillingSaved] = useState(false);
  if (!slots.length) return <p className="rounded-xl bg-[var(--background)] p-4 text-[var(--muted)]">No open sessions right now. Check back soon.</p>;

  return (
    <div className="grid gap-4">
      {!billingSaved ? <form className="grid min-w-0 gap-3 overflow-hidden rounded-xl border border-[var(--line)] p-4" onSubmit={(event) => { event.preventDefault(); setBillingSaved(true); }}>
        <h3 className="font-black">Billing details</h3>
        <p className="text-sm text-[var(--muted)]">Enter your card details to continue. Your details are validated in this browser and are not stored.</p>
        <label className="grid min-w-0 gap-1 font-bold">Name on card<input autoComplete="cc-name" className="min-w-0 w-full rounded-xl border p-3 font-normal" maxLength={100} minLength={2} required /></label>
        <label className="grid min-w-0 gap-1 font-bold">Card number<input aria-label="Card number" autoComplete="cc-number" className="min-w-0 w-full rounded-xl border p-3 font-normal" inputMode="numeric" maxLength={19} minLength={13} pattern="[0-9 ]{13,19}" placeholder="4242 4242 4242 4242" required /></label>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="grid min-w-0 gap-1 font-bold">Expiry<input autoComplete="cc-exp" className="min-w-0 w-full rounded-xl border p-3 font-normal" pattern="(0[1-9]|1[0-2])\/[0-9]{2}" placeholder="MM/YY" required /></label><label className="grid min-w-0 gap-1 font-bold">CVC<input autoComplete="cc-csc" className="min-w-0 w-full rounded-xl border p-3 font-normal" inputMode="numeric" maxLength={4} minLength={3} pattern="[0-9]{3,4}" required type="password" /></label></div>
        <button className="min-h-12 rounded-xl bg-[var(--foreground)] px-6 font-black text-white" type="submit">Save billing details</button>
      </form> : <>
      <div className="flex items-center justify-between gap-3 rounded-xl bg-emerald-50 p-4"><p className="font-bold text-emerald-900">Billing details validated for this request.</p><button className="font-bold text-[var(--accent)] underline" onClick={() => setBillingSaved(false)} type="button">Change</button></div>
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
      <button className="min-h-12 rounded-xl bg-[var(--accent)] px-6 font-black text-white disabled:opacity-60" disabled={pending} type="submit">{pending ? "Sending…" : "Request booking"}</button>
      </form></>}
    </div>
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
        {role === "ATHLETE" && booking.coachExists && <Link className="font-bold text-[var(--accent)] underline" href={`/coaches/${booking.coachId}`}>Coach profile</Link>}
        {role === "COACH" && booking.athleteExists && booking.athleteId && <Link className="font-bold text-[var(--accent)] underline" href={`/athletes/${booking.athleteId}`}>Athlete profile</Link>}
      </div>
      <p className="mt-3 font-semibold">{formatSlot(booking.startsAt, booking.endsAt)}</p>
      {booking.goal && <p className="mt-2 text-[var(--muted)]">Goal: {booking.goal}</p>}
      {((role === "ATHLETE" && (booking.status === "REQUESTED" || booking.status === "CONFIRMED")) || (role === "COACH" && booking.status === "CONFIRMED")) && (
        <form action={action} className="mt-4">
          <button className="min-h-11 rounded-xl border border-[var(--foreground)] px-4 font-bold" type="submit">{role === "ATHLETE" ? "Cancel booking" : "Mark completed"}</button>
        </form>
      )}
      {role === "COACH" && booking.status === "REQUESTED" && <div className="mt-4 flex gap-3"><form action={respondToBookingAction.bind(null, booking.id, "accept")}><button className="min-h-11 rounded-xl bg-[var(--accent)] px-4 font-bold text-white">Accept</button></form><form action={respondToBookingAction.bind(null, booking.id, "decline")}><button className="min-h-11 rounded-xl border px-4 font-bold">Decline</button></form></div>}
      {role === "COACH" && booking.status === "CONFIRMED" && new Date(booking.startsAt) > new Date() && <form action={cancelByCoachAction.bind(null, booking.id)} className="mt-3"><button className="min-h-11 rounded-xl border border-red-700 px-4 font-bold text-red-800">Cancel session</button></form>}
      {role === "ATHLETE" && booking.status === "CANCELLED_BY_COACH" && <p className="mt-3 font-bold text-red-800">CANCELLED_BY_COACH — Your coach cancelled this session.</p>}
      {role === "ATHLETE" && !booking.coachExists && <p className="mt-3 font-bold text-[var(--muted)]">Coach no longer exists.</p>}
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
