"use client";

import { useEffect, useState } from "react";
import { AuthGuard } from "@/components/auth-guard";
import { ErrorNotice, EmptyState, PageHeading } from "@/components/dashboard-ui";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";
import { useAuth } from "@/components/auth-provider";
import type { User, UserRole, UserStatus } from "@/lib/types";

export default function AllUsersPage() {
  const { user: actor } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [filter, setFilter] = useState<"all" | UserStatus>("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [error, setError] = useState("");

  async function reload(nextFilter = filter) {
    setError("");
    try {
      setUsers(await services.getUsers(nextFilter === "all" ? undefined : nextFilter));
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    services.getUsers()
      .then((value) => { if (active) setUsers(value); })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function changeUser(target: User, input: { role?: UserRole; status?: UserStatus }) {
    if (target.id === actor?.id) {
      setError("You cannot change your own account role or status.");
      return;
    }
    setBusyId(target.id);
    setError("");
    try {
      await services.updateUser(target.id, input);
      await reload();
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setBusyId("");
    }
  }

  return <AuthGuard roles={["admin"]}><section>
    <PageHeading eyebrow="Administration" title="All users" description="Review account status and assign platform roles." />
    {error && <div className="mb-5"><ErrorNotice>{error}</ErrorNotice></div>}
    <div className="mb-4 flex items-center gap-3"><label htmlFor="user-status" className="text-sm font-medium">Account status</label><select id="user-status" className="form-input h-10 w-auto min-w-36" value={filter} onChange={(event) => { const value = event.target.value as "all" | UserStatus; setFilter(value); void reload(value); }}><option value="all">All users</option><option value="active">Active</option><option value="blocked">Blocked</option></select></div>
    {loading ? <p className="text-sm text-slate-500">Loading users…</p> : users.length === 0 ? <EmptyState title="No users found" detail="No accounts match this filter." /> : <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
      <table className="w-full min-w-[850px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3">User</th><th className="px-4 py-3">Location</th><th className="px-4 py-3">Blood group</th><th className="px-4 py-3">Role</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Actions</th></tr></thead><tbody className="divide-y divide-slate-100">{users.map((target) => <tr key={target.id}>
        <td className="px-4 py-4"><p className="font-semibold">{target.name}{target.id === actor?.id && <span className="ml-2 text-xs font-normal text-slate-500">(you)</span>}</p><p className="mt-1 text-xs text-slate-500">{target.email}</p></td>
        <td className="px-4 py-4 text-slate-600">{target.district}, {target.upazila}</td><td className="px-4 py-4 font-medium text-rose-900">{target.bloodGroup}</td>
        <td className="px-4 py-4"><select aria-label={`Role for ${target.name}`} disabled={target.id === actor?.id || busyId === target.id} className="form-input h-9 w-32" value={target.role} onChange={(event) => void changeUser(target, { role: event.target.value as UserRole })}><option value="donor">Donor</option><option value="volunteer">Volunteer</option><option value="admin">Admin</option></select></td>
        <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${target.status === "active" ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-900"}`}>{target.status}</span></td>
        <td className="px-4 py-4"><Button disabled={target.id === actor?.id || busyId === target.id} size="sm" variant={target.status === "active" ? "outline" : "default"} className={target.status === "blocked" ? "bg-emerald-700 text-white" : ""} onClick={() => void changeUser(target, { status: target.status === "active" ? "blocked" : "active" })}>{target.status === "active" ? "Block" : "Unblock"}</Button></td>
      </tr>)}</tbody></table>
    </div>}
  </section></AuthGuard>;
}
