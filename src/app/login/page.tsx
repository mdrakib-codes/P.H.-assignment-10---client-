"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { GoogleSignInButton } from "@/components/google-sign-in-button";
import { getApiError } from "@/lib/api";

const schema = z.object({ email: z.email(), password: z.string().min(1, "Enter your password.") });
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({ resolver: zodResolver(schema) });
  const onSubmit = handleSubmit(async (values) => {
    setError("");
    try {
      await login(values);
      const returnTo = new URLSearchParams(window.location.search).get("returnTo");
      router.replace(returnTo?.startsWith("/") && !returnTo.startsWith("//") && !returnTo.includes("\\") ? returnTo : "/dashboard");
    } catch (reason) {
      setError(getApiError(reason));
    }
  });

  return (
    <main className="grid min-h-screen place-items-center bg-[#fbf9f7] px-5 py-10">
      <section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-sm md:p-9">
        <Link href="/" className="text-sm font-semibold text-rose-800">← LifeDrop home</Link>
        <p className="mt-8 text-sm font-semibold uppercase tracking-[0.16em] text-rose-800">Welcome back</p>
        <h1 className="mt-2 text-3xl font-semibold">Sign in to LifeDrop</h1>
        <div className="mt-7">
          <GoogleSignInButton />
          <div className="my-5 flex items-center gap-3 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-200" />or continue with email<span className="h-px flex-1 bg-slate-200" /></div>
        </div>
        <form onSubmit={onSubmit} className="grid gap-5">
          <label className="grid gap-2 text-sm font-medium text-slate-700">Email
            <input type="email" autoComplete="email" className="form-input" aria-invalid={Boolean(errors.email)} {...register("email")} />
            {errors.email && <span className="text-xs font-normal text-rose-800">{errors.email.message}</span>}
          </label>
          <label className="grid gap-2 text-sm font-medium text-slate-700">Password
            <input type="password" autoComplete="current-password" className="form-input" aria-invalid={Boolean(errors.password)} {...register("password")} />
            {errors.password && <span className="text-xs font-normal text-rose-800">{errors.password.message}</span>}
          </label>
          {error && <p role="alert" className="rounded-xl bg-rose-50 p-3 text-sm text-rose-900">{error}</p>}
          <Button disabled={isSubmitting} className="h-11 rounded-full bg-rose-800 text-white hover:bg-rose-900">{isSubmitting ? "Signing in…" : "Sign in"}</Button>
        </form>
        <p className="mt-6 text-center text-sm text-slate-600">New to LifeDrop? <Link href="/register" className="font-semibold text-rose-800">Create an account</Link></p>
      </section>
    </main>
  );
}
