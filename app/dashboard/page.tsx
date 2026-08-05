import { CoachProfileForm } from "@/src/components/coach-profile-form";
import { SiteHeader } from "@/src/components/site-header";
import { requireUser } from "@/src/features/auth/guards";
import { hasCoachProfile } from "@/src/features/coaches/queries";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser();
  const needsProfileCompletion = user.role === "COACH" && !(await hasCoachProfile(user.id));
  return (
    <>
      <SiteHeader user={user} />
      <main className="mx-auto min-h-screen max-w-5xl px-6 py-16">
        <p className="mt-16 text-sm font-bold uppercase tracking-[0.18em] text-[var(--accent)]">{user.role.toLowerCase()} dashboard</p>
        <h1 className="mt-3 text-5xl font-black">Welcome, {user.name}</h1>
        {needsProfileCompletion ? (
          <CoachProfileForm />
        ) : (
          <p className="mt-5 max-w-xl text-lg text-[var(--muted)]">Your role-aware workspace is connected. Booking and availability tools arrive in the Day 2 slice.</p>
        )}
      </main>
    </>
  );
}
