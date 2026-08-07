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
    <section className="mt-5 rounded-2xl border border-[#28323c] bg-[#161c22] p-6 shadow-md">
      <div className="max-w-3xl">
        <p className="text-xs font-black uppercase tracking-[0.16em] text-[#e3fe00] font-heading flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[#e3fe00] animate-pulse"></span>
          AI-Assisted Intent Search
        </p>
        <h2 className="mt-2 text-2xl font-black uppercase tracking-tight text-white font-heading">Describe the coach you need</h2>
        <p className="mt-1 text-sm text-[#9da9b4]">We translate your description into ordinary filters, then search real CoachConnect profiles.</p>
      </div>
      <form action={action} className="mt-4 grid gap-3 md:grid-cols-[1fr_auto]">
        <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">
          What are you working toward?
          <input
            className="min-h-[44px] rounded-xl border border-[#28323c] bg-[#0d1114] px-4 font-normal text-white placeholder-[#9da9b4] focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors"
            maxLength={250}
            minLength={3}
            name="prompt"
            placeholder="A patient beginner running coach for my first 5K"
            required
          />
        </label>
        <button
          className="min-h-[44px] self-end rounded-xl bg-[#e3fe00] px-6 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer font-heading shadow-[0_0_15px_rgba(227,254,0,0.15)] flex items-center justify-center gap-2"
          disabled={pending}
          type="submit"
        >
          {pending ? (
            <>
              <span className="h-3 w-3 rounded-full border-2 border-[#0d1114] border-t-transparent animate-spin"></span>
              Translating…
            </>
          ) : (
            "Search with AI"
          )}
        </button>
      </form>
      {state.error && (
        <p aria-live="polite" className="mt-3 rounded-xl border border-red-500/30 bg-red-950/40 p-3 text-sm font-semibold text-red-300">
          {state.error}
        </p>
      )}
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
      <span className="text-xs font-black uppercase tracking-wider text-[#9da9b4]">AI filters:</span>
      {filters.map((filter) => (
        <Link
          aria-label={`Remove ${filter.label} filter ${filter.value}`}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-full border border-[#e3fe00]/30 bg-[#e3fe00]/10 px-4 py-2 text-xs font-black text-[#e3fe00] transition-all hover:bg-[#e3fe00]/20 hover:border-[#e3fe00] active:scale-95"
          href={removalHref(intent, filter)}
          key={`${filter.kind}-${"index" in filter ? filter.index : filter.value}`}
        >
          {filter.value} <span className="text-sm">×</span>
        </Link>
      ))}
    </div>
  );
}
