"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, ClipboardList, HeartHandshake, UsersRound, Wallet } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { EmptyState, ErrorNotice, PageHeading, StatusBadge } from "@/components/dashboard-ui";
import { Button } from "@/components/ui/button";
import { services } from "@/lib/api";
import type { DashboardStats, DonationRequest } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<DonationRequest[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    let active = true;
    const load = user.role === "admin"
      ? services.getAdminStats().then((value) => { if (active) setStats(value); })
      : services.getRequests({ mine: user.role === "donor" }).then((value) => { if (active) setRequests(value); });
    load.catch((reason: unknown) => { if (active) setError(reason instanceof Error ? reason.message : "Could not load dashboard data."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [user]);

  return (
    <section>
      <PageHeading eyebrow={`${user?.role ?? "member"} dashboard`} title={`Welcome, ${user?.name ?? "back"}`} description="Your LifeDrop workspace and recent activity." />
      {error && <ErrorNotice>{error}</ErrorNotice>}
      {loading && <p className="text-sm text-slate-500">Loading dashboard…</p>}
      {!loading && !error && user?.role === "admin" && stats && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={<UsersRound />} label="Total users" value={stats.totalUsers.toLocaleString()} href="/dashboard/all-users" />
        <StatCard icon={<HeartHandshake />} label="Active donors" value={stats.totalDonors.toLocaleString()} href="/dashboard/all-users" />
        <StatCard icon={<Wallet />} label="Total funding" value={formatMoney(stats.totalFunding)} href="/funding" />
        <StatCard icon={<ClipboardList />} label="Donation requests" value={stats.totalRequests.toLocaleString()} href="/dashboard/all-blood-donation-request" />
      </div>}
      {!loading && !error && user?.role === "donor" && requests.length > 0 && <section className="mt-7">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-semibold">Your latest requests</h2><Link className="text-sm font-semibold text-rose-800 hover:text-rose-950" href="/dashboard/my-donation-requests">View all</Link></div>
        <div className="grid gap-3">{requests.slice(0, 3).map((request) => <RequestSummary key={request.id} request={request} />)}</div>
      </section>}
      {!loading && !error && user?.role === "donor" && requests.length === 0 && <div className="mt-5"><EmptyState title="No requests yet" detail="Create a donation request when someone in your community needs help." /><Button render={<Link href="/dashboard/create-donation-request" />} className="mt-4 rounded-full bg-rose-800 text-white hover:bg-rose-900">Create donation request</Button></div>}
      {!loading && !error && user?.role === "volunteer" && <div className="grid gap-4 sm:grid-cols-2">
        <StatCard icon={<ClipboardList />} label="Requests to review" value={requests.length.toLocaleString()} href="/dashboard/all-blood-donation-request" />
        <StatCard icon={<HeartHandshake />} label="Pending requests" value={requests.filter((request) => request.status === "pending").length.toLocaleString()} href="/dashboard/all-blood-donation-request" />
      </div>}
    </section>
  );
}

function StatCard({ icon, label, value, href }: { icon: ReactNode; label: string; value: string; href: string }) {
  return <Link href={href} className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-rose-300 hover:shadow-sm"><span className="grid h-10 w-10 place-items-center rounded-xl bg-rose-50 text-rose-900">{icon}</span><p className="mt-4 text-sm text-slate-600">{label}</p><p className="mt-1 text-2xl font-semibold">{value}</p><span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-rose-800">Manage <ArrowRight className="h-3 w-3" /></span></Link>;
}

function RequestSummary({ request }: { request: DonationRequest }) {
  return <article className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4"><div><h3 className="font-semibold">{request.recipientName}</h3><p className="mt-1 text-sm text-slate-600">{request.bloodGroup} · {request.recipientDistrict}, {request.recipientUpazila}</p></div><div className="flex items-center gap-3"><StatusBadge status={request.status} /><Button render={<Link href={`/donation-requests/${request.id}`} />} variant="outline" size="sm" className="rounded-full">View</Button></div></article>;
}

function formatMoney(amountInCents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amountInCents / 100);
}
