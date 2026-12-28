"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ExternalLink, Wallet } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { EmptyState, ErrorNotice, PageHeading } from "@/components/dashboard-ui";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";
import type { FundingRecord } from "@/lib/types";

export default function FundingPage() {
  const [funds, setFunds] = useState<FundingRecord[]>([]);
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    services.getFunding().then((value) => { if (active) setFunds(value); })
      .catch((reason: unknown) => { if (active) setError(getApiError(reason)); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function contribute(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const dollars = Number(amount);
    if (!Number.isFinite(dollars) || dollars < 1 || dollars > 10000) {
      setError("Enter an amount between $1 and $10,000.");
      return;
    }
    setPaying(true);
    setError("");
    try {
      const checkoutUrl = await services.createFundingCheckout(Math.round(dollars * 100));
      window.location.assign(checkoutUrl);
    } catch (reason) {
      setError(getApiError(reason));
      setPaying(false);
    }
  }

  return <AuthGuard><section>
    <PageHeading eyebrow="Community support" title="Funding" description="Contributions help support the LifeDrop community. Payments are processed by Stripe when configured." />
    <div className="grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
      <form onSubmit={contribute} className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
        <span className="grid h-11 w-11 place-items-center rounded-xl bg-rose-50 text-rose-900"><Wallet className="h-5 w-5" /></span>
        <h2 className="mt-4 text-lg font-semibold">Make a contribution</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">Choose an amount and continue to the secure Stripe Checkout page.</p>
        <label htmlFor="fund-amount" className="mt-5 grid gap-2 text-sm font-medium text-slate-700">Amount (USD)<input id="fund-amount" type="number" min="1" max="10000" step="0.01" required className="form-input" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="25.00" /></label>
        {error && <div className="mt-4"><ErrorNotice>{error}</ErrorNotice></div>}
        <Button disabled={paying} type="submit" className="mt-5 w-full rounded-full bg-rose-800 text-white hover:bg-rose-900">{paying ? "Opening checkout…" : <>Continue to checkout <ExternalLink className="ml-2 h-4 w-4" /></>}</Button>
      </form>
      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Recent funding</h2><p className="mt-1 text-sm text-slate-600">Completed contributions from the community.</p>
        {loading ? <p className="mt-6 text-sm text-slate-500">Loading funding history…</p> : funds.length === 0 ? <div className="mt-5"><EmptyState title="No contributions yet" detail="Completed contributions will appear here." /></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[430px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-slate-500"><tr><th className="border-b px-3 py-3">Contributor</th><th className="border-b px-3 py-3">Amount</th><th className="border-b px-3 py-3">Date</th></tr></thead><tbody>{funds.map((fund) => <tr key={fund.id}><td className="border-b border-slate-100 px-3 py-4 font-medium">{fund.funderName}</td><td className="border-b border-slate-100 px-3 py-4">{formatMoney(fund.amount)}</td><td className="border-b border-slate-100 px-3 py-4 text-slate-600">{new Date(fund.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
      </section>
    </div>
  </section></AuthGuard>;
}

function formatMoney(amountInCents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amountInCents / 100);
}
