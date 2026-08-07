import Image from "next/image";
import Link from "next/link";
import type { CoachSummary } from "./queries";
import { coachSports, type CoachSearchFilters } from "./schemas";

export function RatingStars({ rating, reviewCount }: { rating: number | null; reviewCount: number }) {
  if (rating === null) return <span className="inline-flex items-center rounded-full border border-[#28323c] bg-[#0d1114] px-3 py-1 text-xs font-bold text-[#9da9b4]">New coach</span>;
  return (
    <span
      aria-label={`${rating.toFixed(1)} out of 5 stars from ${reviewCount} reviews`}
      className="inline-flex items-center gap-1 rounded-full border border-[#e3fe00]/30 bg-[#e3fe00]/10 px-3 py-1 text-xs font-black text-[#e3fe00]"
    >
      ★ {rating.toFixed(1)} <span className="font-semibold text-[#9da9b4]">({reviewCount})</span>
    </span>
  );
}

export function CoachCard({ coach }: { coach: CoachSummary }) {
  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-3xl border border-[#28323c] bg-[#161c22] transition-all duration-300 hover:-translate-y-1 hover:border-[#e3fe00]/50 hover:bg-[#1e262f] hover:shadow-[0_15px_35px_rgba(0,0,0,0.4)]">
      <div>
        <div className="relative overflow-hidden">
          <Image
            alt={`${coach.name}, ${coach.sports.join(" and ")} coach`}
            className="h-56 w-full object-cover transition-transform duration-500 group-hover:scale-105"
            height={448}
            src={coach.photoPath}
            width={640}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#161c22] via-transparent to-transparent opacity-80"></div>
        </div>
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-[#e3fe00] font-heading">{coach.sports.join(" · ")}</p>
              <h2 className="mt-1.5 text-2xl font-black uppercase tracking-tight text-white font-heading group-hover:text-[#e3fe00] transition-colors">{coach.name}</h2>
            </div>
            <RatingStars rating={coach.rating} reviewCount={coach.reviewCount} />
          </div>
          <p className="mt-3 min-h-[48px] text-sm leading-relaxed text-[#9da9b4] line-clamp-2">{coach.headline}</p>
          <div className="mt-4 flex min-w-0 items-start justify-between gap-3 border-t border-[#28323c] pt-4 text-xs font-semibold text-[#9da9b4]">
            <span className="min-w-0 flex-1 break-words">📍 {coach.locationLabel}</span>
            <span className="shrink-0 text-right">From <strong className="text-white text-sm font-black">${(coach.hourlyRateCents / 100).toFixed(0)}</strong> /session</span>
          </div>
        </div>
      </div>
      <div className="px-6 pb-6 pt-2">
        <Link
          className="min-h-[44px] w-full inline-flex items-center justify-center rounded-full bg-[#e3fe00] px-5 py-2.5 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] hover:scale-[1.02] active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(227,254,0,0.15)] font-heading"
          href={`/coaches/${coach.id}`}
        >
          View profile →
        </Link>
      </div>
    </article>
  );
}

export function CoachFilters({ filters }: { filters: CoachSearchFilters }) {
  return (
    <form aria-label="Filter coaches" className="grid gap-4 rounded-2xl border border-[#28323c] bg-[#161c22] p-5 md:grid-cols-[1fr_220px_auto]" method="get">
      <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">Keyword
        <input
          className="min-h-[44px] rounded-xl border border-[#28323c] bg-[#0d1114] px-4 font-normal text-white placeholder-[#9da9b4] focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors"
          defaultValue={filters.keyword ?? ""}
          maxLength={100}
          name="keyword"
          placeholder="Name, specialty, or style"
        />
      </label>
      <label className="grid gap-2 text-xs font-black uppercase tracking-wider text-white">Sport
        <select
          className="min-h-[44px] rounded-xl border border-[#28323c] bg-[#0d1114] px-4 font-normal text-white focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] transition-colors cursor-pointer"
          defaultValue={filters.sport ?? ""}
          name="sport"
        >
          <option value="" className="bg-[#161c22] text-white">All sports</option>
          {coachSports.map((sport) => (
            <option key={sport} value={sport} className="bg-[#161c22] text-white">{sport}</option>
          ))}
        </select>
      </label>
      <button
        className="min-h-[44px] self-end rounded-xl bg-[#e3fe00] px-6 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 cursor-pointer font-heading shadow-[0_0_15px_rgba(227,254,0,0.15)]"
        type="submit"
      >
        Find coaches
      </button>
    </form>
  );
}
