"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Plus, Trash2 } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { EmptyState, ErrorNotice, PageHeading, StatusBadge } from "@/components/dashboard-ui";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";
import type { DonationRequest, RequestStatus } from "@/lib/types";

const filters: Array<{ value: "all" | RequestStatus; label: string }> = [
  { value: "all", label: "All statuses" },
  { value: "pending", label: "Pending" },
  { value: "inprogress", label: "In progress" },
  { value: "done", label: "Done" },
  { value: "canceled", label: "Canceled" },
];

export default function MyDonationRequestsPage() {
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [filter, setFilter] = useState<"all" | RequestStatus>("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function reload() {
    setError("");
    try {
      setRequests(await services.getRequests({ mine: true }));
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    services.getRequests({ mine: true })
      .then((value) => { if (active) setRequests(value); })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function updateStatus(request: DonationRequest, status: RequestStatus) {
    setBusyId(request.id);
    setError("");
    try {
      await services.updateRequestStatus(request.id, status);
      await reload();
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setBusyId("");
    }
  }

  async function removeRequest(request: DonationRequest) {
    if (!window.confirm(`Delete the request for ${request.recipientName}? This cannot be undone.`)) return;
    setBusyId(request.id);
    setError("");
    try {
      await services.deleteRequest(request.id);
      await reload();
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setBusyId("");
    }
  }

  const visible = filter === "all" ? requests : requests.filter((request) => request.status === filter);

  return <AuthGuard roles={["donor"]}><section>
    <PageHeading eyebrow="Donor workspace" title="My donation requests" description="Track and manage requests you created." action={<Button render={<Link href="/dashboard/create-donation-request" />} className="rounded-full bg-rose-800 text-white hover:bg-rose-900"><Plus className="mr-2 h-4 w-4" />New request</Button>} />
    {error && <div className="mb-5"><ErrorNotice>{error}</ErrorNotice></div>}
    <div className="mb-4 flex flex-wrap items-center gap-3"><label htmlFor="status-filter" className="text-sm font-medium">Filter status</label><select id="status-filter" className="form-input h-10 w-auto min-w-40" value={filter} onChange={(event) => setFilter(event.target.value as "all" | RequestStatus)}>{filters.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></div>
    {loading ? <p className="text-sm text-slate-500">Loading your requests…</p> : visible.length === 0 ? <EmptyState title="No requests found" detail={filter === "all" ? "Create a request to ask your community for help." : `You have no ${filter} requests.`} /> : <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Recipient</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Blood</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{visible.map((request) => <tr key={request.id}><td className="px-4 py-4 font-medium">{request.recipientName}</td><td className="px-4 py-4 text-slate-600">{request.recipientUpazila}, {request.recipientDistrict}</td><td className="px-4 py-4 font-semibold text-rose-900">{request.bloodGroup}</td><td className="px-4 py-4 text-slate-600">{new Date(`${request.donationDate}T00:00:00`).toLocaleDateString()}</td><td className="px-4 py-4"><StatusBadge status={request.status} /></td><td className="px-4 py-4"><div className="flex flex-wrap gap-2">
        <Button render={<Link href={`/donation-requests/${request.id}`} />} variant="outline" size="sm" aria-label={`View ${request.recipientName} request`}><Eye className="h-4 w-4" /></Button>
        {request.status === "pending" && <><Button render={<Link href={`/dashboard/my-donation-requests/${request.id}/edit`} />} variant="outline" size="sm" aria-label={`Edit ${request.recipientName} request`}><Pencil className="h-4 w-4" /></Button><Button disabled={busyId === request.id} variant="outline" size="sm" aria-label={`Delete ${request.recipientName} request`} onClick={() => void removeRequest(request)}><Trash2 className="h-4 w-4 text-rose-800" /></Button></>}
        {request.status === "inprogress" && <><Button disabled={busyId === request.id} size="sm" className="bg-emerald-700 text-white" onClick={() => void updateStatus(request, "done")}>Done</Button><Button disabled={busyId === request.id} variant="outline" size="sm" onClick={() => void updateStatus(request, "canceled")}>Cancel</Button></>}
      </div></td></tr>)}</tbody></table>
    </div>}
  </section></AuthGuard>;
}
