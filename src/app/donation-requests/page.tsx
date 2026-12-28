import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { RequestFeed } from "@/components/request-feed";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function DonationRequestsPage() {
  return (
    <main className="min-h-screen bg-[#fbf9f7]">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-5 py-12 md:px-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-rose-800">Community requests</p><h1 className="mt-2 text-4xl font-semibold tracking-tight">Pending donation requests</h1><p className="mt-3 text-slate-600">Review requests that still need a donor.</p></div>
          <Button render={<Link href="/dashboard/create-donation-request" />} className="rounded-full bg-rose-800 text-white hover:bg-rose-900">Create a request</Button>
        </div>
        <RequestFeed />
      </section>
      <SiteFooter />
    </main>
  );
}
