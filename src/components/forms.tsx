"use client";

import { useActionState, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { registerAction, type RegistrationState } from "@/src/features/auth/actions";

const fieldClass = "w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3";

export function RegisterForm() {
  const initialState: RegistrationState = {};
  const [state, action, pending] = useActionState(registerAction, initialState);
  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm font-bold">Name<input className={`${fieldClass} mt-2`} name="name" required /></label>
      <label className="block text-sm font-bold">Email<input className={`${fieldClass} mt-2`} name="email" type="email" required /></label>
      <label className="block text-sm font-bold">Password<input className={`${fieldClass} mt-2`} minLength={12} name="password" type="password" required /></label>
      <label className="block text-sm font-bold">I am joining as<select className={`${fieldClass} mt-2`} defaultValue="ATHLETE" name="role"><option value="ATHLETE">Athlete</option><option value="COACH">Coach</option></select></label>
      {state.error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{state.error}</p> : null}
      <button className="w-full rounded-full bg-[var(--accent)] px-6 py-3 font-bold text-white disabled:opacity-60" disabled={pending}>{pending ? "Creating account…" : "Create account"}</button>
    </form>
  );
}

export function SignInForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(formData: FormData) {
    setPending(true);
    setError("");
    try {
      const result = await signIn("credentials", {
        email: formData.get("email"),
        password: formData.get("password"),
        redirect: false,
      });
      if (result?.error) {
        setError("Email or password is incorrect.");
        return;
      }
      router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Sign in is temporarily unavailable. Please try again.");
    } finally {
      setPending(false);
    }
  }
  return (
    <form action={submit} className="space-y-4">
      <label className="block text-sm font-bold">Email<input className={`${fieldClass} mt-2`} name="email" type="email" required /></label>
      <label className="block text-sm font-bold">Password<input className={`${fieldClass} mt-2`} name="password" type="password" required /></label>
      {error ? <p className="rounded-lg bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p> : null}
      <button className="w-full rounded-full bg-[var(--accent)] px-6 py-3 font-bold text-white disabled:opacity-60" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}
