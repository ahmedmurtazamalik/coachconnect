import Link from "next/link";
import { SiteFooter } from "@/src/components/site-footer";
import { SiteHeader } from "@/src/components/site-header";
import { getSiteHeaderUser } from "@/src/features/auth/header";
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
  const params = await searchParams;
  const parsed = coachSearchSchema.safeParse({ sport: scalar(params.sport) || undefined, keyword: scalar(params.keyword) || undefined, city: scalar(params.city) || undefined, format: scalar(params.format) || undefined, minPrice: scalar(params.minPrice) || undefined, maxPrice: scalar(params.maxPrice) || undefined, priceSort: scalar(params.priceSort) || undefined });
  const filters = parsed.success ? parsed.data : {};
  const aiMode = scalar(params.mode) === "ai";
  const aiIntent = aiMode ? parseCoachSearchIntentParams({
    sport: scalar(params.sport),
    level: scalar(params.level),
    style: scalar(params.style),
    keywords: multiple(params.keywords),
  }) : null;
  const [coaches, headerUser] = await Promise.all([
    aiMode ? (aiIntent ? listCoachSummariesByIntent(aiIntent) : Promise.resolve([])) : listCoachSummaries(filters),
    getSiteHeaderUser(),
  ]);

  return (
    <>
    <SiteHeader user={headerUser} />
    <main className="mx-auto min-h-screen max-w-7xl px-5 py-10 sm:px-8">
      <nav aria-label="Breadcrumb"><Link className="font-bold text-[var(--accent)]" href="/">← CoachConnect</Link></nav>
      <header className="mb-10 mt-12 max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--accent)]">Local coaching, real availability</p>
        <h1 className="mt-3 text-4xl font-black leading-tight sm:text-6xl">Find the coach who fits your next goal.</h1>
        <p className="mt-5 text-lg leading-8 text-[var(--muted)]">Search by sport, specialty, name, or coaching style. Every result is a real profile in CoachConnect.</p>
      </header>
      <CoachFilters filters={filters} />
      <AiCoachSearchForm />
      {aiMode && aiIntent && <AiFilterChips intent={aiIntent} />}
      <div className="mt-6 flex items-center justify-between gap-4">
        <p aria-live="polite" className="font-bold">{coaches.length} {coaches.length === 1 ? "coach" : "coaches"}</p>
        {(aiMode || Object.keys(filters).length > 0) && <Link className="font-bold text-[var(--accent)] underline" href="/coaches">Clear filters</Link>}
      </div>
      {coaches.length ? (
        <section aria-label="Coach results" className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {coaches.map((coach) => <CoachCard coach={coach} key={coach.id} />)}
        </section>
      ) : (
        <section className="mt-6 rounded-[1.5rem] border border-dashed border-[var(--line)] bg-[var(--surface)] p-10 text-center">
          <h2 className="text-2xl font-black">No coaches match those filters.</h2>
          <p className="mt-2 text-[var(--muted)]">Try another sport or a broader keyword.</p>
        </section>
      )}
    </main>
    <SiteFooter />
    </>
  );
}
