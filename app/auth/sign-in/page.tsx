import Link from "next/link";
import { SiteHeader } from "@/src/components/site-header";
import { SignInForm } from "@/src/components/forms";

export default async function SignInPage({ searchParams }: { searchParams: Promise<{ registered?: string }> }) {
  const { registered } = await searchParams;
  return (
    <div className="min-h-screen bg-[#0d1114] text-white">
      <SiteHeader />
      <main className="mx-auto flex min-h-[calc(100vh-80px)] max-w-md flex-col justify-center px-5 py-12">
        <div className="rounded-3xl border border-[#28323c] bg-[#161c22] p-8 shadow-xl">
          <Link className="mb-6 inline-flex items-center text-xs font-black uppercase tracking-wider text-[#e3fe00] hover:underline" href="/">
            ← Back to CoachConnect
          </Link>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white font-heading">Welcome back</h1>
          <p className="mb-6 mt-2 text-sm text-[#9da9b4]">Sign in to manage sessions and availability.</p>
          {registered ? (
            <p className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-3 text-sm font-semibold text-emerald-300">
              Account created. You can sign in now.
            </p>
          ) : null}
          <SignInForm />
          <p className="mt-6 text-center text-xs font-semibold text-[#9da9b4]">
            Need an account?{" "}
            <Link className="font-extrabold text-[#e3fe00] uppercase hover:underline" href="/auth/sign-up">
              Create one
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
