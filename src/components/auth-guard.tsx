"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import type { UserRole } from "@/lib/types";

export function AuthGuard({ children, roles }: { children: ReactNode; roles?: UserRole[] }) {
  const { user, loading, authError } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) router.replace(`/login?returnTo=${encodeURIComponent(window.location.pathname)}`);
  }, [loading, router, user]);

  if (loading || !user) return <div className="mx-auto grid min-h-[40vh] max-w-lg place-items-center px-5 text-sm text-slate-500">{authError ? <p role="alert" className="rounded-xl bg-amber-50 p-4 text-amber-900">{authError} Sign in after the API is available.</p> : "Checking your session…"}</div>;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl border border-rose-200 bg-white p-8 text-center">
        <h1 className="text-xl font-semibold">You don&apos;t have access to this page.</h1>
        <Link href="/dashboard" className="mt-4 inline-block font-semibold text-rose-700">Return to your dashboard</Link>
      </div>
    );
  }
  return children;
}
