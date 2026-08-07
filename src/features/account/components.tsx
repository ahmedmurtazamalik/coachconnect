import { becomeDualAction, deleteAccountAction, deleteAthleteProfileAction, deleteCoachProfileAction, updateNameAction } from "./actions";

export function AccountSettings({ name, role, onboarding = false }: { name: string; role: "ATHLETE" | "COACH" | "DUAL"; onboarding?: boolean }) {
  const canDeleteCoachProfile = !onboarding && (role === "COACH" || role === "DUAL");
  const canDeleteAthleteProfile = !onboarding && (role === "ATHLETE" || role === "DUAL");

  return (
    <details className="mt-8 rounded-[1.5rem] border border-[var(--line)] bg-white p-6">
      <summary className="cursor-pointer text-xl font-black">Account settings</summary>
      <div className="mt-5 grid gap-5">
        <form action={updateNameAction} className="flex flex-wrap gap-3">
          <label className="font-bold">Display name <input className="ml-2 rounded-xl border p-3 font-normal" defaultValue={name} name="name" required /></label>
          <button className="rounded-xl bg-[var(--accent)] px-5 font-bold text-white">Update name</button>
        </form>
        {!onboarding && role === "ATHLETE" && <form action={becomeDualAction}><button className="rounded-xl border border-[var(--accent)] px-5 py-3 font-bold text-[var(--accent)]">Add a coach profile</button></form>}
        {(canDeleteCoachProfile || canDeleteAthleteProfile) && (
          <div className="flex flex-wrap gap-3">
            {canDeleteCoachProfile && <form action={deleteCoachProfileAction}><button className="rounded-xl border border-red-700 px-5 py-3 font-bold text-red-800">Delete coach profile</button></form>}
            {canDeleteAthleteProfile && <form action={deleteAthleteProfileAction}><button className="rounded-xl border border-red-700 px-5 py-3 font-bold text-red-800">Delete athlete profile</button></form>}
          </div>
        )}
        <form action={deleteAccountAction}>
          <button className="rounded-xl bg-red-800 px-5 py-3 font-bold text-white">Delete account</button>
          <p className="mt-2 text-sm text-[var(--muted)]">Your identity is anonymized. Booking and cancellation history is preserved.</p>
        </form>
      </div>
    </details>
  );
}
