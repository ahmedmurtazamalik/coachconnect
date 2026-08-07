import Link from "next/link";
import { getServerSession } from "next-auth";
import { getAuthOptions } from "@/src/features/auth/config";
import { SiteHeader } from "@/src/components/site-header";
import { AiCoachSearchForm, AiFilterChips } from "@/src/features/ai/components";
import { parseCoachSearchIntentParams } from "@/src/features/ai/search";
import { CoachCard, CoachFilters } from "@/src/features/coaches/components";
import { listCoachSummaries, listCoachSummariesByIntent } from "@/src/features/coaches/queries";
import { coachSearchSchema } from "@/src/features/coaches/schemas";

export const dynamic = "force-dynamic";

type CoachesPageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> };

function scalar(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

function multiple(value: string | string[] | undefined) {
  return Array.isArray(value) ? value : value ? [value] : undefined;
}

export default async function CoachesPage({ searchParams }: CoachesPageProps) {
  const [params, session] = await Promise.all([searchParams, getServerSession(getAuthOptions())]);
  const parsed = coachSearchSchema.safeParse({ sport: scalar(params.sport) || undefined, keyword: scalar(params.keyword) || undefined });
  const filters = parsed.success ? parsed.data : {};
  const aiMode = scalar(params.mode) === "ai";
  const aiIntent = aiMode ? parseCoachSearchIntentParams({
    sport: scalar(params.sport),
    level: scalar(params.level),
    style: scalar(params.style),
    keywords: multiple(params.keywords),
  }) : null;
  const coaches = aiMode
    ? (aiIntent ? await listCoachSummariesByIntent(aiIntent) : [])
    : await listCoachSummaries(filters);

  const headerUser = session?.user ? { name: session.user.name, role: session.user.role } : undefined;

  return (
    <div className="min-h-screen bg-[#0d1114] text-white">
      <SiteHeader user={headerUser} />
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-6">
          <Link className="min-h-[44px] inline-flex items-center text-xs font-black uppercase tracking-wider text-[#e3fe00] hover:underline" href="/">
            ← CoachConnect Home
          </Link>
        </nav>
        <header className="mb-10 max-w-3xl">
          <p className="text-xs font-black uppercase tracking-[0.18em] text-[#e3fe00] font-heading">Local Coaching · Real Availability</p>
          <h1 className="mt-3 text-4xl font-black uppercase leading-tight tracking-tight font-heading sm:text-6xl">
            Find the coach who fits your next goal.
          </h1>
          <p className="mt-4 text-base leading-relaxed text-[#9da9b4]">
            Search by sport (Basketball, Strength, Running), specialty, name, or coaching style. Every result is a real profile in CoachConnect.
          </p>
        </header>

        <CoachFilters filters={filters} />
        <AiCoachSearchForm />
        {aiMode && aiIntent && <AiFilterChips intent={aiIntent} />}

        <div className="mt-8 flex items-center justify-between gap-4 border-b border-[#28323c] pb-4">
          <p aria-live="polite" className="font-extrabold text-sm uppercase tracking-wider text-white">
            <span className="text-[#e3fe00]">{coaches.length}</span> {coaches.length === 1 ? "coach" : "coaches"} available
          </p>
          {(aiMode || filters.sport || filters.keyword) && (
            <Link className="min-h-[44px] inline-flex items-center text-xs font-black uppercase tracking-wider text-[#e3fe00] hover:underline" href="/coaches">
              Clear filters
            </Link>
          )}
        </div>

        {coaches.length ? (
          <section aria-label="Coach results" className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {coaches.map((coach) => <CoachCard coach={coach} key={coach.id} />)}
          </section>
        ) : (
          <section className="mt-8 rounded-2xl border border-dashed border-[#28323c] bg-[#161c22] p-12 text-center">
            <h2 className="text-2xl font-black uppercase font-heading text-white">No coaches match those filters.</h2>
            <p className="mt-2 text-[#9da9b4]">Try selecting another sport or entering a broader keyword.</p>
            <Link className="mt-6 inline-flex min-h-[44px] items-center rounded-full bg-[#e3fe00] px-6 py-2.5 text-xs font-black uppercase tracking-wider text-[#0d1114]" href="/coaches">
              Reset all filters
            </Link>
          </section>
        )}
      </main>
    </div>
  );
}
