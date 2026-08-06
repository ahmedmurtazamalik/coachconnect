"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { CoachSearchIntent } from "./schemas";
import { intentToCoachSearchParams } from "./search";
import { naturalLanguageCoachSearchAction, type AiSearchState } from "./actions";

const initialState: AiSearchState = {};

export function AiCoachSearchForm() {
  const [state, action, pending] = useActionState(naturalLanguageCoachSearchAction, initialState);
  return (
    <section className="mt-5 rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-5">
      <div className="max-w-3xl">
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-[var(--accent)]">AI-assisted search</p>
        <h2 className="mt-2 text-2xl font-black">Describe the coach you need</h2>
        <p className="mt-2 text-[var(--muted)]">We translate your description into ordinary filters, then search real CoachConnect profiles.</p>
      </div>
      <form action={action} className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
        <label className="grid gap-2 font-bold">What are you working toward?
          <input className="min-h-11 rounded-xl border border-[var(--line)] bg-white px-4 font-normal" maxLength={250} minLength={3} name="prompt" placeholder="A patient beginner running coach for my first 5K" required />
        </label>
        <button className="min-h-11 self-end rounded-xl bg-[var(--accent)] px-6 font-bold text-white disabled:opacity-60" disabled={pending} type="submit">
          {pending ? "Translating…" : "Search with AI"}
        </button>
      </form>
      {state.error && <p aria-live="polite" className="mt-3 rounded-xl bg-amber-50 p-3 font-semibold text-amber-900">{state.error}</p>}
    </section>
  );
}

type RemovableFilter =
  | { kind: "sport" | "level" | "coachingStyle"; label: string; value: string }
  | { kind: "keyword"; label: string; value: string; index: number };

function removalHref(intent: CoachSearchIntent, filter: RemovableFilter): string {
  const next: CoachSearchIntent = { ...intent, keywords: [...intent.keywords] };
  if (filter.kind === "keyword") next.keywords.splice(filter.index, 1);
  else delete next[filter.kind];

  const hasFilters = Boolean(next.sport || next.level || next.coachingStyle || next.keywords.length);
  return hasFilters ? `/coaches?${intentToCoachSearchParams(next).toString()}` : "/coaches";
}

export function AiFilterChips({ intent }: { intent: CoachSearchIntent }) {
  const filters: RemovableFilter[] = [
    ...(intent.sport ? [{ kind: "sport" as const, label: "sport", value: intent.sport }] : []),
    ...(intent.level ? [{ kind: "level" as const, label: "level", value: intent.level }] : []),
    ...(intent.coachingStyle ? [{ kind: "coachingStyle" as const, label: "style", value: intent.coachingStyle }] : []),
    ...intent.keywords.map((value, index) => ({ kind: "keyword" as const, label: "keyword", value, index })),
  ];

  return (
    <div aria-label="AI filters" className="mt-4 flex flex-wrap items-center gap-2">
      <span className="font-semibold">AI filters:</span>
      {filters.map((filter) => (
        <Link
          aria-label={`Remove ${filter.label} filter ${filter.value}`}
          className="rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-2 text-sm font-bold"
          href={removalHref(intent, filter)}
          key={`${filter.kind}-${"index" in filter ? filter.index : filter.value}`}
        >
          {filter.value} ×
        </Link>
      ))}
    </div>
  );
}
