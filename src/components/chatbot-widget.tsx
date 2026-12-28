"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Bot, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getApiError, services } from "@/lib/api";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  provider?: "ai" | "faq";
}

const safetyNote = "This is general information, not personal medical advice. Please consult a healthcare professional about your own eligibility or health concerns.";

export function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const nextId = useRef(0);
  const messageEnd = useRef<HTMLDivElement>(null);

  useEffect(() => { messageEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = input.trim();
    if (!message || loading) return;
    setInput("");
    setError("");
    setMessages((current) => [...current, { id: nextId.current++, role: "user", content: message }]);
    setLoading(true);
    try {
      const answer = await services.sendChatMessage(message);
      setMessages((current) => [...current, { id: nextId.current++, role: "assistant", content: answer.reply, provider: answer.provider }]);
    } catch (reason) {
      setError(getApiError(reason));
    } finally {
      setLoading(false);
    }
  }

  return <>
    {open && <section aria-label="Blood donation information chatbot" className="fixed bottom-20 right-4 z-40 flex h-[min(34rem,calc(100vh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:right-6">
      <header className="flex items-center justify-between bg-[#4c101e] px-4 py-3 text-white"><div className="flex items-center gap-2"><Bot className="h-5 w-5" /><div><h2 className="text-sm font-semibold">Blood donation guide</h2><p className="text-xs text-rose-100">General information only</p></div></div><button type="button" onClick={() => setOpen(false)} aria-label="Close chatbot" className="rounded-lg p-1 hover:bg-white/10"><X className="h-4 w-4" /></button></header>
      <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 && <div className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700"><p className="font-semibold">What can I help with?</p><p className="mt-1">Ask about preparing to donate, the donation process, or aftercare.</p></div>}
        {messages.map((message) => <div key={message.id} className={`max-w-[90%] rounded-xl px-3 py-2 text-sm leading-6 ${message.role === "user" ? "ml-auto bg-rose-800 text-white" : "bg-slate-100 text-slate-800"}`}>
          {message.content}
          {message.role === "assistant" && <><p className="mt-2 border-t border-slate-300 pt-2 text-xs text-slate-600">{safetyNote}</p>{message.provider === "faq" && <p className="mt-1 text-[11px] text-slate-500">Basic FAQ response (AI service not configured).</p>}</>}
        </div>)}
        {loading && <p className="text-sm text-slate-500">Preparing a general-information response…</p>}
        {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-xs text-rose-900">{error}</p>}
        <div ref={messageEnd} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-slate-200 p-3"><label htmlFor="chat-message" className="sr-only">Ask a blood donation question</label><input id="chat-message" value={input} onChange={(event) => setInput(event.target.value)} maxLength={500} placeholder="Ask a general question…" className="form-input h-10 min-w-0 flex-1" /><Button disabled={loading || !input.trim()} type="submit" aria-label="Send question" className="h-10 w-10 rounded-xl bg-rose-800 p-0 text-white hover:bg-rose-900"><Send className="h-4 w-4" /></Button></form>
    </section>}
    <button type="button" onClick={() => setOpen((value) => !value)} aria-label={open ? "Close donation guide" : "Open donation guide"} aria-expanded={open} className="fixed bottom-4 right-4 z-40 grid h-12 w-12 place-items-center rounded-full bg-rose-800 text-white shadow-lg hover:bg-rose-900 sm:right-6"><MessageCircle className="h-5 w-5" /></button>
  </>;
}
