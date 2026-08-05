import Link from "next/link";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col justify-center px-6 py-20">
      <p className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-[var(--accent)]">CoachConnect</p>
      <h1 className="max-w-3xl text-5xl font-black leading-tight sm:text-7xl">Find the right coach for what you are actually working on.</h1>
      <p className="mt-6 max-w-2xl text-lg leading-8 text-[var(--muted)]">Browse focused local coaches, see real availability, and reserve a session without phone tag.</p>
      <div className="mt-10 flex flex-wrap gap-4">
        <Link className="rounded-full bg-[var(--accent)] px-6 py-3 font-bold text-white hover:bg-[var(--accent-strong)]" href="/coaches">Browse coaches</Link>
        <Link className="rounded-full border border-[var(--line)] bg-white px-6 py-3 font-bold" href="/auth/sign-in">Sign in</Link>
      </div>
    </main>
  );
}
