"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { EmptyState, ErrorNotice, PageHeading, StatusBadge } from "@/components/dashboard-ui";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";
import { getApiError, services } from "@/lib/api";
import type { DonationRequest, RequestStatus } from "@/lib/types";

type RequestFilter = "all" | RequestStatus;

export default function AllBloodDonationRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [filter, setFilter] = useState<RequestFilter>("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function reload() {
    setError("");
    try {
      setRequests(await services.getRequests());
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    services.getRequests()
      .then((value) => { if (active) setRequests(value); })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function changeStatus(request: DonationRequest, status: RequestStatus) {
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

  async function remove(request: DonationRequest) {
    if (!window.confirm(`Delete the request for ${request.recipientName}?`)) return;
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

  const visible = requests.filter((request) => {
    const matchesStatus = filter === "all" || request.status === filter;
    const query = search.trim().toLocaleLowerCase();
    const matchesSearch = !query || [
      request.recipientName,
      request.requesterName,
      request.recipientDistrict,
      request.recipientUpazila,
    ].some((value) => value.toLocaleLowerCase().includes(query));
    return matchesStatus && matchesSearch;
  });

  return <AuthGuard roles={["admin", "volunteer"]}><section>
    <PageHeading eyebrow={user?.role === "admin" ? "Administration" : "Volunteer workspace"} title="All blood donation requests" description={user?.role === "admin" ? "Review and manage requests across LifeDrop." : "Review requests and update their donation status."} />
    {error && <div className="mb-5"><ErrorNotice>{error}</ErrorNotice></div>}
    <div className="mb-4 grid gap-3 sm:grid-cols-2">
      <label htmlFor="request-search" className="grid gap-1 text-sm font-medium">Search requests<input id="request-search" className="form-input h-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Recipient, requester, or location" /></label>
      <label htmlFor="request-status" className="grid gap-1 text-sm font-medium">Status<select id="request-status" className="form-input h-10" value={filter} onChange={(event) => setFilter(event.target.value as RequestFilter)}><option value="all">All statuses</option><option value="pending">Pending</option><option value="inprogress">In progress</option><option value="done">Done</option><option value="canceled">Canceled</option></select></label>
    </div>
    {loading ? <p className="text-sm text-slate-500">Loading requests…</p> : visible.length === 0 ? <EmptyState title="No requests found" detail="There are no requests matching this status." /> : <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[880px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">Recipient</th><th className="px-4 py-3">Requester</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Blood</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{visible.map((request) => <tr key={request.id}>
        <td className="px-4 py-4 font-semibold">{request.recipientName}</td><td className="px-4 py-4 text-slate-600">{request.requesterName}</td><td className="px-4 py-4 text-slate-600">{request.recipientUpazila}, {request.recipientDistrict}</td><td className="px-4 py-4 font-semibold text-rose-900">{request.bloodGroup}</td><td className="px-4 py-4"><StatusBadge status={request.status} /></td>
        <td className="px-4 py-4"><div className="flex items-center gap-2">
          <Button render={<Link href={`/donation-requests/${request.id}`} />} aria-label="View request" variant="outline" size="sm"><Eye className="h-4 w-4" /></Button>
          {user?.role === "admin" && <><Button render={<Link href={`/dashboard/all-blood-donation-request/${request.id}/edit`} />} aria-label="Edit request" variant="outline" size="sm"><Pencil className="h-4 w-4" /></Button><Button disabled={busyId === request.id} aria-label="Delete request" variant="outline" size="sm" onClick={() => void remove(request)}><Trash2 className="h-4 w-4 text-rose-800" /></Button></>}
          {request.status === "pending" && <Button disabled={busyId === request.id} size="sm" className="bg-rose-800 text-white" onClick={() => void changeStatus(request, "inprogress")}>In progress</Button>}
          {request.status === "inprogress" && <><Button disabled={busyId === request.id} size="sm" className="bg-emerald-700 text-white" onClick={() => void changeStatus(request, "done")}>Done</Button><Button disabled={busyId === request.id} variant="outline" size="sm" onClick={() => void changeStatus(request, "canceled")}>Cancel</Button></>}
        </div></td>
      </tr>)}</tbody></table>
    </div>}
  </section></AuthGuard>;
}
