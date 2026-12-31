"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin, UserRound } from "lucide-react";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { api, getApiError } from "@/lib/api";
import type { DonationRequest, RequestStatus } from "@/lib/types";

export default function DonationRequestDetailsPage() {
  return <Suspense fallback={<p className="p-8 text-center text-sm text-slate-500">Loading request details…</p>}><DonationRequestDetails /></Suspense>;
}

function DonationRequestDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [request, setRequest] = useState<DonationRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    api.get<{ request: DonationRequest }>(`/requests/${encodeURIComponent(id)}`)
      .then(({ data }) => { if (active) setRequest(data.request); })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id]);

  async function changeStatus(status: RequestStatus) {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch<{ request: DonationRequest }>(`/requests/${encodeURIComponent(id)}/status`, { status });
      setRequest(data.request);
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#fbf9f7]">
      <SiteHeader />
      <AuthGuard>
        <section className="mx-auto max-w-3xl px-5 py-10 md:px-8">
          <Link href="/donation-requests" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-rose-800"><ArrowLeft className="h-4 w-4" />Back to requests</Link>
          {loading && <p className="mt-8 text-slate-500">Loading request details…</p>}
          {error && <p role="alert" className="mt-8 rounded-xl bg-rose-50 p-4 text-sm text-rose-900">{error}</p>}
          {!loading && request && <article className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm md:p-9">
            <div className="flex flex-wrap items-start justify-between gap-4"><div><span className="rounded-full bg-rose-100 px-3 py-1 text-sm font-bold text-rose-900">{request.bloodGroup}</span><h1 className="mt-4 text-3xl font-semibold">Blood needed for {request.recipientName}</h1></div><StatusBadge status={request.status} /></div>
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              <Detail label="Location" value={`${request.recipientUpazila}, ${request.recipientDistrict}`} icon={<MapPin className="h-4 w-4" />} />
              <Detail label="Hospital" value={request.hospital} icon={<MapPin className="h-4 w-4" />} />
              <Detail label="Address" value={request.address} icon={<MapPin className="h-4 w-4" />} />
              <Detail label="Donation date and time" value={`${new Date(`${request.donationDate}T00:00:00`).toLocaleDateString()} · ${request.donationTime}`} icon={<CalendarDays className="h-4 w-4" />} />
              <Detail label="Requested by" value={request.requesterName} icon={<UserRound className="h-4 w-4" />} />
              <Detail label="Donor" value={request.donorName ?? "Waiting for a donor"} icon={<UserRound className="h-4 w-4" />} />
            </div>
            <div className="mt-6 rounded-2xl bg-[#fbf9f7] p-5"><h2 className="font-semibold">Message</h2><p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-700">{request.requestMessage}</p></div>
            {error && <p role="alert" className="mt-5 rounded-xl bg-rose-50 p-3 text-sm text-rose-900">{error}</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              {request.status === "pending" && user?.role === "donor" && request.requesterId !== user.id && <Button disabled={busy} onClick={() => void changeStatus("inprogress")} className="rounded-full bg-rose-800 text-white hover:bg-rose-900">{busy ? "Confirming…" : "I can donate"}</Button>}
              {request.status === "inprogress" && request.donorId === user?.id && <><Button disabled={busy} onClick={() => void changeStatus("done")} className="rounded-full bg-emerald-700 text-white hover:bg-emerald-800">Mark donation done</Button><Button disabled={busy} variant="outline" onClick={() => void changeStatus("canceled")} className="rounded-full">Cancel donation</Button></>}
              {["admin", "volunteer"].includes(user?.role ?? "") && request.status === "pending" && <Button disabled={busy} onClick={() => void changeStatus("inprogress")} className="rounded-full bg-rose-800 text-white hover:bg-rose-900">Mark in progress</Button>}
            </div>
          </article>}
          {!loading && !request && !error && <div className="mt-8 rounded-2xl bg-white p-8 text-center text-slate-600">This request could not be found.</div>}
        </section>
      </AuthGuard>
    </main>
  );
}

function Detail({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return <div className="rounded-xl border border-slate-200 p-4"><p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{icon}{label}</p><p className="mt-2 text-sm font-medium text-slate-800">{value}</p></div>;
}

function StatusBadge({ status }: { status: RequestStatus }) {
  const color = status === "done" ? "bg-emerald-100 text-emerald-800" : status === "canceled" ? "bg-slate-100 text-slate-700" : status === "inprogress" ? "bg-amber-100 text-amber-800" : "bg-rose-100 text-rose-800";
  return <span className={`rounded-full px-3 py-1 text-sm font-medium ${color}`}>{status}</span>;
}
