"use client";

import Link from "next/link";
import { useActionState } from "react";
import { PendingSubmitButton } from "@/src/components/pending-submit-button";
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
  if (!slots.length) return <p className="rounded-xl border border-[#28323c] bg-[#0d1114] p-4 text-[#9da9b4] text-sm">No open sessions right now. Check back soon.</p>;

  return (
    <form action={action} className="grid gap-4">
      <fieldset className="grid gap-3">
        <legend className="font-black uppercase tracking-wider text-xs text-[#e3fe00] font-heading mb-2">Choose an open session</legend>
        {slots.map((slot, index) => (
          <label className="flex min-h-[48px] cursor-pointer items-center gap-3 rounded-xl border border-[#28323c] bg-[#0d1114] p-3.5 transition-all hover:border-[#e3fe00]/40 has-[:checked]:border-[#e3fe00] has-[:checked]:bg-[#161c22]" key={slot.id}>
            <input defaultChecked={index === 0} className="accent-[#e3fe00] h-4 w-4" name="slotId" required type="radio" value={slot.id} />
            <span className="font-bold text-sm text-white">{formatSlot(slot.startsAt, slot.endsAt)}</span>
          </label>
        ))}
      </fieldset>
      <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">What would you like to work on? <span className="font-normal lowercase text-[#9da9b4]">(optional)</span>
        <textarea className="min-h-24 rounded-xl border border-[#28323c] bg-[#0d1114] p-3 font-normal text-white placeholder-[#9da9b4] focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors" maxLength={500} name="goal" placeholder="Share a concise goal with your coach." />
      </label>
      {state.error && <p aria-live="polite" className="rounded-xl border border-red-500/30 bg-red-950/40 p-3 font-semibold text-red-300 text-sm">{state.error}</p>}
      <button className="min-h-[48px] rounded-full bg-[#e3fe00] px-6 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-[0_0_15px_rgba(227,254,0,0.15)] flex items-center justify-center gap-2 font-heading" disabled={pending} type="submit">
        {pending ? (
          <>
            <span className="h-3 w-3 rounded-full border-2 border-[#0d1114] border-t-transparent animate-spin"></span>
            Confirming…
          </>
        ) : (
          "Confirm booking"
        )}
      </button>
    </form>
  );
}

export function BookingCard({ booking, role }: { booking: DashboardBooking; role: "ATHLETE" | "COACH" }) {
  const action = role === "ATHLETE" ? cancelBookingAction.bind(null, booking.id) : completeBookingAction.bind(null, booking.id);
  return (
    <article className="rounded-2xl border border-[#28323c] bg-[#161c22] p-6 shadow-md transition-all hover:border-[#e3fe00]/30">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-black uppercase tracking-[0.14em] text-[#e3fe00] font-heading">{booking.status}</p>
          <h3 className="mt-1 text-xl font-black uppercase tracking-tight text-white font-heading">{role === "ATHLETE" ? "With" : "Athlete"}: {booking.otherPartyName}</h3>
        </div>
        {role === "ATHLETE" && <Link className="font-extrabold text-xs uppercase tracking-wider text-[#e3fe00] hover:underline" href={`/coaches/${booking.coachId}`}>Coach profile →</Link>}
      </div>
      <p className="mt-3 font-semibold text-sm text-[#cbd5e1]">{formatSlot(booking.startsAt, booking.endsAt)}</p>
      {booking.goal && <p className="mt-2 text-sm text-[#9da9b4]">Goal: {booking.goal}</p>}
      {booking.status === "CONFIRMED" && (
        <form action={action} className="mt-4">
          <PendingSubmitButton
            className="min-h-[44px] rounded-full border border-[#28323c] bg-[#0d1114] px-5 text-xs font-extrabold uppercase tracking-wider text-white transition-all hover:border-[#e3fe00]/50 hover:bg-[#1e262f] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer"
            idleLabel={role === "ATHLETE" ? "Cancel booking" : "Mark completed"}
            pendingLabel={role === "ATHLETE" ? "Cancelling…" : "Completing…"}
          />
        </form>
      )}
      {role === "ATHLETE" && booking.status === "COMPLETED" && (
        booking.review
          ? <p className="mt-5 border-t border-[#28323c] pt-5 font-bold text-sm text-[#e3fe00]">Your review: ★ {booking.review.rating}/5{booking.review.comment ? ` — ${booking.review.comment}` : ""}</p>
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
