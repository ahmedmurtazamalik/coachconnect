"use client";

import { useActionState, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { registerAction, type RegistrationState } from "@/src/features/auth/actions";

const fieldClass = "w-full min-h-[44px] rounded-xl border border-[#28323c] bg-[#0d1114] px-4 py-3 text-white placeholder-[#9da9b4] focus:border-[#e3fe00] focus:ring-2 focus:ring-[#e3fe00] font-normal transition-colors";

export function RegisterForm() {
  const initialState: RegistrationState = {};
  const [state, action, pending] = useActionState(registerAction, initialState);
  return (
    <form action={action} className="space-y-5">
      <label className="block text-xs font-black uppercase tracking-wider text-white">
        Name
        <input className={`${fieldClass} mt-2`} name="name" placeholder="Alex Morgan" required />
      </label>
      <label className="block text-xs font-black uppercase tracking-wider text-white">
        Email
        <input className={`${fieldClass} mt-2`} name="email" placeholder="athlete@coachconnect.demo" type="email" required />
      </label>
      <label className="block text-xs font-black uppercase tracking-wider text-white">
        Password
        <input className={`${fieldClass} mt-2`} minLength={12} name="password" placeholder="At least 12 characters" type="password" required />
      </label>
      <label className="block text-xs font-black uppercase tracking-wider text-white">
        I am joining as
        <select className={`${fieldClass} mt-2 cursor-pointer`} defaultValue="ATHLETE" name="role">
          <option value="ATHLETE" className="bg-[#161c22]">Athlete</option>
          <option value="COACH" className="bg-[#161c22]">Coach</option>
        </select>
      </label>
      {state.error ? (
        <p className="rounded-xl border border-red-500/30 bg-red-950/40 p-3 text-sm font-semibold text-red-300" role="alert">
          {state.error}
        </p>
      ) : null}
      <button
        className="w-full min-h-[48px] rounded-full bg-[#e3fe00] px-6 py-3 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-[0_0_20px_rgba(227,254,0,0.15)] flex items-center justify-center gap-2"
        disabled={pending}
      >
        {pending ? (
          <>
            <span className="h-3 w-3 rounded-full border-2 border-[#0d1114] border-t-transparent animate-spin"></span>
            Creating account…
          </>
        ) : (
          "Create account"
        )}
      </button>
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
    <form action={submit} className="space-y-5">
      <label className="block text-xs font-black uppercase tracking-wider text-white">
        Email
        <input className={`${fieldClass} mt-2`} name="email" placeholder="email@domain.com" type="email" required />
      </label>
      <label className="block text-xs font-black uppercase tracking-wider text-white">
        Password
        <input className={`${fieldClass} mt-2`} name="password" placeholder="Your password" type="password" required />
      </label>
      {error ? (
        <p className="rounded-xl border border-red-500/30 bg-red-950/40 p-3 text-sm font-semibold text-red-300" role="alert">
          {error}
        </p>
      ) : null}
      <button
        className="w-full min-h-[48px] rounded-full bg-[#e3fe00] px-6 py-3 font-black uppercase text-xs tracking-wider text-[#0d1114] transition-all hover:bg-[#cce400] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer shadow-[0_0_20px_rgba(227,254,0,0.15)] flex items-center justify-center gap-2"
        disabled={pending}
      >
        {pending ? (
          <>
            <span className="h-3 w-3 rounded-full border-2 border-[#0d1114] border-t-transparent animate-spin"></span>
            Signing in…
          </>
        ) : (
          "Sign in"
        )}
      </button>
    </form>
  );
}
