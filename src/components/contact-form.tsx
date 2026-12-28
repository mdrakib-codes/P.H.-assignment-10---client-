"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";

export function ContactForm() {
  const [message, setMessage] = useState("");
  const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!contactEmail) {
      setMessage("Contact email is not configured. Set NEXT_PUBLIC_CONTACT_EMAIL to enable this form.");
      return;
    }
    const form = new FormData(event.currentTarget);
    const subject = encodeURIComponent(`LifeDrop message from ${String(form.get("name"))}`);
    const body = encodeURIComponent(`From: ${String(form.get("name"))} (${String(form.get("email"))})\n\n${String(form.get("message"))}`);
    window.location.href = `mailto:${contactEmail}?subject=${subject}&body=${body}`;
    setMessage("Your email application is opening with the message ready to send.");
    event.currentTarget.reset();
  }

  return (
    <form onSubmit={submit} className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5">
      <label className="grid gap-2 text-sm font-medium text-slate-700">Name<input name="name" autoComplete="name" required minLength={2} className="form-input" /></label>
      <label className="grid gap-2 text-sm font-medium text-slate-700">Email<input name="email" type="email" autoComplete="email" required className="form-input" /></label>
      <label className="grid gap-2 text-sm font-medium text-slate-700">Message<textarea name="message" rows={4} required minLength={10} className="form-input h-auto py-3" /></label>
      {message && <p role="status" className="text-sm text-slate-600">{message}</p>}
      <Button type="submit" className="rounded-full bg-rose-800 text-white hover:bg-rose-900">Prepare message</Button>
    </form>
  );
}
