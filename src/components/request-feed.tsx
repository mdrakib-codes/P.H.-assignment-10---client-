"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { api, getApiError } from "@/lib/api";
import type { DonationRequest } from "@/lib/types";

export function RequestFeed({ limit }: { limit?: number }) {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get<{ requests: DonationRequest[] }>("/requests", { params: { status: "pending" } })
      .then(({ data }) => setRequests(limit ? data.requests.slice(0, limit) : data.requests))
      .catch((reason: unknown) => setError(getApiError(reason)))
      .finally(() => setLoading(false));
  }, [limit]);

  if (loading) return <div className="rounded-2xl bg-slate-50 p-8 text-center text-sm text-slate-500">Loading pending requests…</div>;
  if (error) return <div role="alert" className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">{error} <span className="block pt-1 text-amber-800">Start the API and configure MongoDB to load current requests.</span></div>;
  if (requests.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
        <p className="font-medium">No open requests right now.</p>
        <p className="mt-1 text-sm text-slate-500">Check back soon, or sign up to be ready when someone needs you.</p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {requests.map((request) => (
        <article key={request.id} className="rounded-2xl border border-slate-200 bg-[#fbf9f7] p-5 transition hover:-translate-y-0.5 hover:shadow-md">
          <div className="flex items-start justify-between gap-3">
            <div><span className="inline-flex rounded-full bg-rose-100 px-3 py-1 text-sm font-bold text-rose-800">{request.bloodGroup}</span><h3 className="mt-3 font-semibold">{request.recipientName} needs blood</h3></div>
          </div>
          <div className="mt-5 space-y-2 text-sm text-slate-600">
            <p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-rose-700" />{request.recipientDistrict}, {request.recipientUpazila}</p>
            <p className="flex items-center gap-2"><CalendarDays className="h-4 w-4 text-rose-700" />{new Date(`${request.donationDate}T${request.donationTime}`).toLocaleString()}</p>
          </div>
          <Link href={`/donation-requests/${request.id}`} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-rose-800 hover:text-rose-900">View request <ArrowRight className="h-4 w-4" /></Link>
        </article>
      ))}
      {limit && <div className="flex items-center justify-center rounded-2xl border border-dashed border-slate-300 p-6"><Button render={<Link href="/donation-requests" />} variant="outline" className="rounded-full">View all requests <ArrowRight className="ml-2" /></Button></div>}
    </div>
  );
}
