"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter, usePathname } from "next/navigation";
import { Suspense, useState, type ReactNode } from "react";
import {
  ChartNoAxesCombined,
  FilePlus2,
  Heart,
  Home,
  ListChecks,
  LogOut,
  Menu,
  Search,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { useAuth } from "@/components/auth-provider";
import type { UserRole } from "@/lib/types";

interface NavigationItem {
  href: string;
  label: string;
  icon: typeof Home;
  roles: UserRole[];
}

const navigation: NavigationItem[] = [
  { href: "/dashboard", label: "Overview", icon: Home, roles: ["donor", "volunteer", "admin"] },
  { href: "/dashboard/my-donation-requests", label: "My requests", icon: ListChecks, roles: ["donor"] },
  { href: "/dashboard/create-donation-request", label: "Create request", icon: FilePlus2, roles: ["donor"] },
  { href: "/dashboard/all-blood-donation-request", label: "All requests", icon: Heart, roles: ["volunteer", "admin"] },
  { href: "/dashboard/all-users", label: "All users", icon: Users, roles: ["admin"] },
  { href: "/search", label: "Find donors", icon: Search, roles: ["donor", "volunteer", "admin"] },
  { href: "/funding", label: "Funding", icon: Wallet, roles: ["donor", "volunteer", "admin"] },
  { href: "/dashboard/profile", label: "My profile", icon: ChartNoAxesCombined, roles: ["donor", "volunteer", "admin"] },
];

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signOutError, setSignOutError] = useState("");
  const router = useRouter();
  const items = navigation.filter((item) => user && item.roles.includes(user.role));

  async function signOut() {
    setSignOutError("");
    try {
      await logout();
      router.replace("/");
    } catch {
      setSignOutError("Could not sign out. Please try again.");
    }
  }

  return (
    <AuthGuard>
      <div className="min-h-screen bg-[#f7f5f2] text-slate-900 md:flex">
        <aside className="hidden min-h-screen w-64 shrink-0 flex-col bg-[#4c101e] px-4 py-6 text-white md:flex">
          <Link href="/" className="flex items-center gap-3 px-3 text-xl font-bold"><span className="grid h-10 w-10 place-items-center rounded-xl bg-white/10">L</span>LifeDrop</Link>
          <p className="mt-10 px-3 text-xs font-semibold uppercase tracking-[0.16em] text-rose-200">{user?.role} workspace</p>
          <Suspense fallback={<div className="mt-3 h-48 rounded-xl bg-white/5" />}><SidebarLinks items={items} /></Suspense>
          <div className="mt-auto border-t border-white/15 pt-5">
            <div className="mb-4 flex items-center gap-3 px-2">
              {user?.avatarUrl ? <Image src={user.avatarUrl} alt="" width={40} height={40} unoptimized className="h-10 w-10 rounded-full object-cover" /> : <span className="grid h-10 w-10 place-items-center rounded-full bg-rose-200 font-semibold text-rose-950">{user?.name.slice(0, 1).toUpperCase()}</span>}
              <div className="min-w-0"><p className="truncate text-sm font-semibold">{user?.name}</p><p className="text-xs capitalize text-rose-200">{user?.role}</p></div>
            </div>
            <Link href="/" className="flex items-center gap-3 rounded-xl px-3 py-2 text-sm text-rose-50 hover:bg-white/10">Public site</Link>
            <button type="button" onClick={signOut} className="mt-1 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-sm text-rose-50 hover:bg-white/10"><LogOut className="h-4 w-4" />Sign out</button>
            {signOutError && <p role="alert" className="mt-2 px-2 text-xs text-rose-200">{signOutError}</p>}
          </div>
        </aside>
        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 md:hidden">
            <Link href="/" className="font-bold text-rose-950">LifeDrop</Link>
            <button type="button" onClick={() => setMobileOpen((open) => !open)} aria-expanded={mobileOpen} aria-label={mobileOpen ? "Close dashboard menu" : "Open dashboard menu"} className="rounded-lg p-2 hover:bg-slate-100">{mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}</button>
          </header>
          {mobileOpen && <><Suspense fallback={null}><SidebarLinks items={items} mobile onNavigate={() => setMobileOpen(false)} /></Suspense><div className="border-b border-slate-200 bg-white px-3 pb-3 md:hidden"><button type="button" onClick={signOut} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm text-rose-900"><LogOut className="h-4 w-4" />Sign out</button></div></>}
          {signOutError && <p role="alert" className="mx-5 mt-4 rounded-xl bg-rose-50 p-3 text-sm text-rose-900 md:hidden">{signOutError}</p>}
          <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 md:px-8 md:py-9">{children}</main>
        </div>
      </div>
    </AuthGuard>
  );
}

function SidebarLinks({ items, mobile = false, onNavigate }: { items: NavigationItem[]; mobile?: boolean; onNavigate?: () => void }) {
  const pathname = usePathname();
  return <nav aria-label="Dashboard navigation" className={mobile ? "grid gap-1 border-b border-slate-200 bg-white p-3 md:hidden" : "mt-3 grid gap-1"}>
    {items.map(({ href, label, icon: Icon }) => {
      const active = pathname === href || (href !== "/dashboard" && pathname.startsWith(`${href}/`));
      return <Link key={href} href={href} onClick={onNavigate} className={mobile
        ? `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm ${active ? "bg-rose-50 font-semibold text-rose-950" : "text-slate-700 hover:bg-slate-50"}`
        : `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${active ? "bg-white text-rose-950" : "text-rose-50 hover:bg-white/10"}`}><Icon className="h-4 w-4" />{label}</Link>;
    })}
  </nav>;
}
