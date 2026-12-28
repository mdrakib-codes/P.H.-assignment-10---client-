import Link from "next/link";
import { ArrowRight, HeartHandshake, MapPin, ShieldCheck, UsersRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SiteHeader } from "@/components/site-header";
import { RequestFeed } from "@/components/request-feed";
import { SiteFooter } from "@/components/site-footer";
import { ContactForm } from "@/components/contact-form";

const benefits = [
  { icon: HeartHandshake, title: "Every donor matters", text: "A single donation can help patients when time matters most." },
  { icon: MapPin, title: "Find help nearby", text: "Connect with donors and requests in your local community." },
  { icon: ShieldCheck, title: "People-first by design", text: "Share only the details needed to coordinate a donation." },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#fbf9f7] text-slate-900">
      <SiteHeader />
      <section className="relative overflow-hidden">
        <div className="absolute -right-28 -top-32 h-[32rem] w-[32rem] rounded-full bg-rose-100/70 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-[1.05fr_.95fr] md:px-10 md:py-24">
          <div className="max-w-2xl">
            <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white/80 px-4 py-2 text-sm font-semibold text-rose-900">
            <span className="h-2 w-2 rounded-full bg-rose-800" /> A community that shows up
            </span>
            <h1 className="text-5xl font-semibold leading-[1.05] tracking-[-0.055em] md:text-7xl">
              A little of you. <span className="text-rose-800">A lot of hope.</span>
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
              LifeDrop brings local blood donors and people in need together. Find a match, answer a call, and make showing up easier.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button render={<Link href="/register" />} size="lg" className="h-12 rounded-full bg-rose-800 px-6 text-base text-white hover:bg-rose-900">
                Join as a donor <ArrowRight className="ml-2" />
              </Button>
              <Button render={<Link href="/search" />} variant="outline" size="lg" className="h-12 rounded-full border-slate-300 bg-white px-6 text-base">
                Search donors
              </Button>
            </div>
            <div className="mt-10 flex items-center gap-3 text-sm text-slate-500">
              <UsersRound className="h-5 w-5 text-rose-600" />
              <span>Real people. Nearby support. One community.</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="absolute -inset-4 rotate-3 rounded-[2.5rem] bg-rose-200/60" />
            <div className="relative rounded-[2rem] bg-[#a61b35] p-7 text-white shadow-2xl shadow-rose-900/15 md:p-10">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-rose-100">The power to help</p>
                  <p className="mt-2 text-4xl font-semibold tracking-tight">Starts with you.</p>
                </div>
                <div className="rounded-2xl bg-white/10 p-3"><HeartHandshake className="h-7 w-7" /></div>
              </div>
              <div className="my-9 rounded-2xl border border-white/15 bg-white/10 p-5">
                <p className="text-sm text-rose-100">One donation can support</p>
                <p className="mt-1 text-2xl font-semibold">up to three lives</p>
                <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/20">
                  <div className="h-full w-2/3 rounded-full bg-rose-200" />
                </div>
                <div className="mt-2 flex justify-between text-xs text-rose-100"><span>One donor</span><span>Three lives</span></div>
              </div>
              <p className="text-sm leading-6 text-rose-100">Your time and care can bring comfort to a patient and their family. Find a local request and take the first step.</p>
              <Link href="/donation-requests" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold hover:text-rose-100">
                Explore open requests <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section id="about" className="mx-auto max-w-7xl px-5 pb-16 md:px-10 md:pb-24">
        <div className="grid gap-4 md:grid-cols-3">
          {benefits.map(({ icon: Icon, title, text }) => (
            <article key={title} className="rounded-2xl border border-slate-200/80 bg-white p-6">
              <Icon className="h-6 w-6 text-rose-600" />
              <h2 className="mt-5 text-lg font-semibold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="requests" className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-16 md:px-10">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-rose-600">Help close to home</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight">People need you today</h2>
            </div>
            <Button render={<Link href="/donation-requests" />} variant="outline" className="rounded-full">
              See all requests <ArrowRight className="ml-2" />
            </Button>
          </div>
          <RequestFeed limit={3} />
        </div>
      </section>
      <section id="contact" className="mx-auto grid max-w-7xl gap-8 px-5 py-16 md:grid-cols-[.8fr_1.2fr] md:px-10">
        <div><p className="text-sm font-semibold uppercase tracking-[0.16em] text-rose-800">Get in touch</p><h2 className="mt-2 text-3xl font-semibold tracking-tight">We’re here to help</h2><p className="mt-3 max-w-md leading-7 text-slate-600">Questions about finding a donor or joining the community? Send a message and we’ll help you get started.</p></div>
        <ContactForm />
      </section>
      <SiteFooter />
    </main>
  );
}
