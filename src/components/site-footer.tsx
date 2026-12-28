import Link from "next/link";
import { Droplets } from "lucide-react";

export function SiteFooter() {
  const email = process.env.NEXT_PUBLIC_CONTACT_EMAIL;
  const phone = process.env.NEXT_PUBLIC_CONTACT_PHONE;
  return (
    <footer className="border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 sm:grid-cols-2 md:px-10 lg:grid-cols-4">
        <div><Link href="/" className="inline-flex items-center gap-2 font-bold"><Droplets className="h-5 w-5 text-rose-800" />LifeDrop</Link><p className="mt-3 max-w-xs text-sm leading-6 text-slate-600">A community that helps blood donors and people who need them find one another.</p></div>
        <div><h2 className="font-semibold">Explore</h2><div className="mt-3 grid gap-2 text-sm text-slate-600"><Link href="/donation-requests" className="hover:text-rose-800">Donation requests</Link><Link href="/search" className="hover:text-rose-800">Find donors</Link><Link href="/funding" className="hover:text-rose-800">Funding</Link></div></div>
        <div><h2 className="font-semibold">Your account</h2><div className="mt-3 grid gap-2 text-sm text-slate-600"><Link href="/register" className="hover:text-rose-800">Become a donor</Link><Link href="/login" className="hover:text-rose-800">Sign in</Link><Link href="/dashboard" className="hover:text-rose-800">Dashboard</Link></div></div>
        <div><h2 className="font-semibold">Contact</h2><div className="mt-3 grid gap-2 text-sm text-slate-600">{email && <a href={`mailto:${email}`} className="hover:text-rose-800">{email}</a>}{phone && <a href={`tel:${phone}`} className="hover:text-rose-800">{phone}</a>}{!email && !phone && <p>Contact details can be configured with the client environment variables.</p>}<Link href="/#contact" className="font-medium text-rose-800 hover:text-rose-900">Send a message</Link></div></div>
      </div>
      <div className="border-t border-slate-100 py-4 text-center text-xs text-slate-500">LifeDrop community platform</div>
    </footer>
  );
}
