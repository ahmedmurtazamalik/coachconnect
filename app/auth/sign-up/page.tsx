import Link from "next/link";
import { SiteHeader } from "@/src/components/site-header";
import { RegisterForm } from "@/src/components/forms";

export default function SignUpPage() {
  return (
    <div className="min-h-screen bg-[#0d1114] text-white">
      <SiteHeader />
      <main className="mx-auto flex min-h-[calc(100vh-80px)] max-w-md flex-col justify-center px-5 py-12">
        <div className="rounded-3xl border border-[#28323c] bg-[#161c22] p-8 shadow-xl">
          <Link className="mb-6 inline-flex items-center text-xs font-black uppercase tracking-wider text-[#e3fe00] hover:underline" href="/">
            ← Back to CoachConnect
          </Link>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white font-heading">Create your account</h1>
          <p className="mb-6 mt-2 text-sm text-[#9da9b4]">Choose a role now; you can start with the focused demo flow immediately.</p>
          <RegisterForm />
          <p className="mt-6 text-center text-xs font-semibold text-[#9da9b4]">
            Already registered?{" "}
            <Link className="font-extrabold text-[#e3fe00] uppercase hover:underline" href="/auth/sign-in">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
