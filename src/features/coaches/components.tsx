import Image from "next/image";
import Link from "next/link";
import type { CoachSummary } from "./queries";
import { coachSports, type CoachSearchFilters } from "./schemas";

export function RatingStars({ rating, reviewCount }: { rating: number | null; reviewCount: number }) {
  if (rating === null) return <span className="text-sm font-semibold text-[var(--muted)]">New coach</span>;
  return <span aria-label={`${rating.toFixed(1)} out of 5 stars from ${reviewCount} reviews`} className="text-sm font-bold">★ {rating.toFixed(1)} <span className="font-normal text-[var(--muted)]">({reviewCount})</span></span>;
}

export function CoachCard({ coach }: { coach: CoachSummary }) {
  return (
    <article className="overflow-hidden rounded-[1.75rem] border border-[var(--line)] bg-[var(--surface)] shadow-[0_18px_45px_rgba(23,28,25,0.07)]">
      <Image alt={`${coach.name}, ${coach.sports.join(" and ")} coach`} className="h-56 w-full object-cover" height={448} src={coach.photoPath} width={640} />
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.14em] text-[var(--accent)]">{coach.sports.join(" · ")}</p>
            <h2 className="mt-2 text-2xl font-black">{coach.name}</h2>
          </div>
          <RatingStars rating={coach.rating} reviewCount={coach.reviewCount} />
        </div>
        <p className="mt-3 min-h-12 leading-6 text-[var(--muted)]">{coach.headline}</p>
        <p className="mt-4 text-sm text-[var(--muted)]">{coach.locationLabel} · From <strong className="text-[var(--foreground)]">${(coach.hourlyRateCents / 100).toFixed(0)}/session</strong></p>
        <Link className="mt-6 inline-flex min-h-11 items-center justify-center rounded-full bg-[var(--accent)] px-5 font-bold text-white hover:bg-[var(--accent-strong)]" data-interactive="button" href={`/coaches/${coach.id}`}>View profile</Link>
      </div>
    </article>
  );
}

export function CoachFilters({ filters }: { filters: CoachSearchFilters }) {
  return (
    <form aria-label="Filter coaches" className="grid gap-4 rounded-[1.5rem] border border-[var(--line)] bg-[var(--surface)] p-5 md:grid-cols-[1fr_220px_auto]" method="get">
      <label className="grid gap-2 font-bold">Keyword
        <input className="min-h-11 rounded-xl border border-[var(--line)] bg-white px-4 font-normal" defaultValue={filters.keyword ?? ""} maxLength={100} name="keyword" placeholder="Name, specialty, or style" />
      </label>
      <label className="grid gap-2 font-bold">Sport
        <select className="min-h-11 rounded-xl border border-[var(--line)] bg-white px-4 font-normal" defaultValue={filters.sport ?? ""} name="sport">
          <option value="">All sports</option>
          {coachSports.map((sport) => <option key={sport} value={sport}>{sport}</option>)}
        </select>
      </label>
      <button className="min-h-11 self-end rounded-xl bg-[var(--foreground)] px-6 font-bold text-white" type="submit">Find coaches</button>
    </form>
  );
}
