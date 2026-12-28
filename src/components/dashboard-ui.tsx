import type { ReactNode } from "react";
import type { RequestStatus } from "@/lib/types";

export function PageHeading({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>{eyebrow && <p className="text-xs font-bold uppercase tracking-[0.16em] text-rose-800">{eyebrow}</p>}<h1 className="mt-1 text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>{description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">{description}</p>}</div>
      {action}
    </div>
  );
}

export function StatusBadge({ status }: { status: RequestStatus }) {
  const style = status === "done" ? "bg-emerald-100 text-emerald-800" : status === "canceled" ? "bg-slate-100 text-slate-700" : status === "inprogress" ? "bg-amber-100 text-amber-900" : "bg-rose-100 text-rose-900";
  const label = status === "inprogress" ? "In progress" : status[0].toUpperCase() + status.slice(1);
  return <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${style}`}>{label}</span>;
}

export function ErrorNotice({ children }: { children: ReactNode }) {
  return <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{children}</p>;
}

export function EmptyState({ title, detail }: { title: string; detail: string }) {
  return <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center"><p className="font-semibold">{title}</p><p className="mt-2 text-sm text-slate-600">{detail}</p></div>;
}
