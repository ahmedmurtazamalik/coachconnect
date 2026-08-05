import Link from "next/link";

export default function CoachProfilePlaceholder() {
  return <main className="mx-auto min-h-screen max-w-5xl px-6 py-16"><Link className="font-bold text-[var(--accent)]" href="/coaches">← Coaches</Link><h1 className="mt-16 text-5xl font-black">Coach profile</h1><p className="mt-5 text-[var(--muted)]">Profile and availability details arrive in the Day 2 slice.</p></main>;
}
