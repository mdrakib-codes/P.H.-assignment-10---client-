"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";

function safeReturnTo(value: string | null): string {
  return value?.startsWith("/") && !value.startsWith("//") && !value.includes("\\") ? value : "/dashboard";
}

export function GoogleSignInButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function continueWithGoogle() {
    setLoading(true);
    setError("");
    try {
      const returnTo = safeReturnTo(new URLSearchParams(window.location.search).get("returnTo"));
      window.sessionStorage.setItem("lifedrop-google-return-to", returnTo);
      const url = await services.startGoogleLogin();
      window.location.assign(url);
    } catch (reason) {
      setError(getApiError(reason));
      setLoading(false);
    }
  }

  return (
    <div>
      <Button
        type="button"
        variant="outline"
        disabled={loading}
        onClick={() => void continueWithGoogle()}
        className="h-11 w-full rounded-full border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
      >
        <span aria-hidden="true" className="mr-2 text-lg font-bold text-blue-600">G</span>
        {loading ? "Connecting to Google…" : "Continue with Google"}
      </Button>
      {error && <p role="alert" className="mt-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-900">{error}</p>}
    </div>
  );
}
