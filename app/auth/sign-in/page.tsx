import Link from "next/link";
import { SignInForm } from "@/src/components/forms";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ registered?: string }> }) {
  const { registered } = await searchParams;
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <Link className="mb-8 text-sm font-bold text-[var(--accent)]" href="/">← CoachConnect</Link>
      <h1 className="text-4xl font-black">Welcome back</h1>
      <p className="mb-8 mt-3 text-[var(--muted)]">Sign in to manage sessions and availability.</p>
      {registered ? <p className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-900">Account created. You can sign in now.</p> : null}
      <SignInForm />
      <p className="mt-6 text-center text-sm">Need an account? <Link className="font-bold text-[var(--accent)]" href="/auth/sign-up">Create one</Link></p>
    </main>
  );
}
