"use client";

import { useMemo, useState } from "react";
import { coachSports } from "@/src/features/coaches/schemas";

export function SportSelector({ initialSports = [] }: { initialSports?: readonly string[] }) {
  const [selected, setSelected] = useState<string[]>(() => initialSports.filter((sport) => coachSports.includes(sport as (typeof coachSports)[number])).slice(0, 3));
  const [choice, setChoice] = useState("");
  const available = useMemo(() => coachSports.filter((sport) => !selected.includes(sport)), [selected]);

  function addSport() {
    if (!choice || selected.length >= 3 || selected.includes(choice)) return;
    setSelected((current) => [...current, choice]);
    setChoice("");
  }

  return (
    <fieldset className="space-y-3">
      <legend className="text-sm font-bold">Sports</legend>
      {selected.map((sport) => <input key={sport} name="sports" type="hidden" value={sport} />)}
      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="min-w-0 flex-1 text-sm font-semibold">
          Choose a sport
          <select className="mt-2 min-h-12 w-full rounded-xl border border-[var(--line)] bg-white px-4 font-normal" disabled={selected.length >= 3} onChange={(event) => setChoice(event.target.value)} value={choice}>
            <option value="">Select from 25 sports</option>
            {available.map((sport) => <option key={sport} value={sport}>{sport}</option>)}
          </select>
        </label>
        <button className="min-h-12 self-end rounded-xl border border-[var(--accent)] px-5 font-bold text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-50" disabled={!choice || selected.length >= 3} onClick={addSport} type="button">Add sport</button>
      </div>
      {selected.length ? <ul aria-label="Selected sports" className="flex flex-wrap gap-2">{selected.map((sport) => <li key={sport}><button aria-label={`Remove ${sport}`} className="rounded-full bg-[var(--mint)] px-4 py-2 text-sm font-bold text-[var(--accent-strong)]" onClick={() => setSelected((current) => current.filter((value) => value !== sport))} type="button">{sport} <span aria-hidden="true">×</span></button></li>)}</ul> : <p className="text-sm text-[var(--muted)]">Add at least one sport. You can select up to three.</p>}
    </fieldset>
  );
}
