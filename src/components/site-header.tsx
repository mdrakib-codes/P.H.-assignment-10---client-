"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Droplets, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/components/auth-provider";

export function SiteHeader() {
  const { user, loading, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  async function signOut() {
    setError("");
    try {
      await logout();
      setProfileOpen(false);
      router.push("/");
    } catch {
      setError("Could not sign out. Please try again.");
    }
  }

  const links = [
    { href: "/donation-requests", label: "Donation requests" },
    { href: "/search", label: "Find donors" },
    ...(user ? [{ href: "/funding", label: "Funding" }] : []),
  ];

  return (
    <header className="relative z-20 border-b border-slate-200/70 bg-[#fbf9f7]/95">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 md:px-10" aria-label="Main navigation">
        <Link href="/" className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-rose-800 text-white"><Droplets className="h-5 w-5" /></span>
          LifeDrop
        </Link>
        <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 md:flex">
          {links.map((link) => <Link key={link.href} href={link.href} className="hover:text-rose-800">{link.label}</Link>)}
        </div>
        <div className="hidden items-center gap-3 md:flex">
          {loading ? <span className="text-sm text-slate-500">Checking session…</span> : user ? (
            <div className="relative">
              <button type="button" className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-2 py-1.5 text-sm font-semibold" onClick={() => setProfileOpen((open) => !open)} aria-expanded={profileOpen} aria-label="Open account menu">
                {user.avatarUrl ? <Image src={user.avatarUrl} alt="" width={32} height={32} unoptimized className="h-8 w-8 rounded-full object-cover" /> : <span className="grid h-8 w-8 place-items-center rounded-full bg-rose-100 text-rose-800">{user.name.slice(0, 1).toUpperCase()}</span>}
                <span className="max-w-28 truncate">{user.name}</span><ChevronDown className="h-4 w-4" />
              </button>
              {profileOpen && <div className="absolute right-0 top-12 z-30 w-48 rounded-xl border border-slate-200 bg-white p-2 shadow-lg"><Link className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50" href="/dashboard">Dashboard</Link><Link className="block rounded-lg px-3 py-2 text-sm hover:bg-slate-50" href="/dashboard/profile">Profile</Link><button type="button" onClick={signOut} className="w-full rounded-lg px-3 py-2 text-left text-sm text-rose-800 hover:bg-rose-50">Sign out</button></div>}
            </div>
          ) : <><Button render={<Link href="/login" />} variant="ghost" className="rounded-full">Login</Button><Button render={<Link href="/register" />} className="rounded-full bg-rose-800 px-5 text-white hover:bg-rose-900">Join as a donor</Button></>}
        </div>
        <button type="button" className="rounded-lg p-2 text-slate-700 md:hidden" onClick={() => setMenuOpen((open) => !open)} aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen}>
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>
      {menuOpen && <div className="border-t border-slate-200 bg-white px-5 py-3 md:hidden">
        <div className="mx-auto grid max-w-7xl gap-1">{links.map((link) => <Link key={link.href} href={link.href} onClick={() => setMenuOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">{link.label}</Link>)}
          {user ? <><Link href="/dashboard" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">Dashboard</Link><Link href="/dashboard/profile" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">Profile</Link><button type="button" className="rounded-lg px-3 py-2 text-left text-sm text-rose-800 hover:bg-rose-50" onClick={signOut}>Sign out</button></> : <><Link href="/login" className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-slate-50">Login</Link><Link href="/register" className="rounded-lg px-3 py-2 text-sm font-medium text-rose-800 hover:bg-rose-50">Join as a donor</Link></>}
        </div>
      </div>}
      {error && <p role="alert" className="absolute right-5 top-full rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-800">{error}</p>}
    </header>
  );
}
