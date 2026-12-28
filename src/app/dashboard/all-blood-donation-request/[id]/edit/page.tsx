"use client";

import { useParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { DonationRequestForm } from "@/components/donation-request-form";
import { ErrorNotice } from "@/components/dashboard-ui";
import { getApiError, services } from "@/lib/api";
import type { DonationRequest } from "@/lib/types";

export default function AdminEditDonationRequestPage() {
  return <Suspense fallback={<p className="text-sm text-slate-500">Loading request…</p>}><AdminEditRequest /></Suspense>;
}

function AdminEditRequest() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    services.getRequest(id).then((value) => { if (active) setRequest(value); })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  return <AuthGuard roles={["admin"]}>{loading ? <p className="text-sm text-slate-500">Loading request…</p> : error ? <ErrorNotice>{error}</ErrorNotice> : request ? <DonationRequestForm request={request} /> : <ErrorNotice>Request not found.</ErrorNotice>}</AuthGuard>;
}
