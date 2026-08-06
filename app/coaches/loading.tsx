export default function CoachesLoading() {
  return (
    <main className="mx-auto min-h-screen max-w-7xl px-5 py-10 sm:px-8">
      <div aria-live="polite" className="mt-16" role="status">
        <p className="text-sm font-bold uppercase tracking-[0.18em] text-[var(--accent)]">CoachConnect</p>
        <h1 className="mt-3 text-4xl font-black sm:text-6xl">Loading coaches…</h1>
        <p className="mt-4 text-lg text-[var(--muted)]">Preparing current profiles and open availability.</p>
        <div aria-hidden="true" className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }, (_, index) => <div className="h-80 animate-pulse rounded-[1.5rem] bg-[var(--surface)]" key={index} />)}
        </div>
      </div>
    </main>
  );
}
