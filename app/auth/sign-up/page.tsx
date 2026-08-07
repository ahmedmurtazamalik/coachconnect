import Link from "next/link";
import { RegisterForm } from "@/src/components/forms";

export default function SignUpPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-16">
      <Link className="mb-8 text-sm font-bold text-[var(--accent)]" href="/">← CoachConnect</Link>
      <h1 className="text-4xl font-black">Create your account</h1>
      <p className="mb-8 mt-3 text-[var(--muted)]">Choose a role now; you can start with the focused demo flow immediately.</p>
      <RegisterForm />
      <p className="mt-6 text-center text-sm">Already registered? <Link className="font-bold text-[var(--accent)]" href="/auth/sign-in">Sign in</Link></p>
    </main>
  );
}
