"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Loader2, MessageSquare, Send, Trash2, X } from "lucide-react";
import { useCompany } from "@/components/CompanyProvider";
import { NETWORK_ERROR, type ChatSection } from "@/lib/demo-chat";
import ChatResults from "./ChatResults";

interface Message {
  id: number;
  role: "user" | "assistant";
  text?: string;
  error?: boolean;
  sections?: ChatSection[];
}

export default function DummyChatbot() {
  const { session } = useCompany();
  const [open, setOpen] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const sequence = useRef(0);
  const controller = useRef<AbortController | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    controller.current?.abort();
    controller.current = null;
  }, []);
  useEffect(() => {
    if (content.current) content.current.scrollTop = content.current.scrollHeight;
  }, [messages, loading, open]);
  useEffect(() => { if (open) input.current?.focus(); }, [open]);

  function clear() {
    controller.current?.abort();
    controller.current = null;
    setLoading(false);
    setMessages([]);
    setPrompt("");
    input.current?.focus();
  }

  async function send(value: string) {
    const text = value.trim();
    if (!text || controller.current) return;
    setPrompt("");
    setMessages(previous => [...previous, { id: sequence.current++, role: "user", text }]);
    setLoading(true);
    const request = new AbortController();
    controller.current = request;
    const timeout = setTimeout(() => request.abort("timeout"), 20_000);
    try {
      const response = await fetch("/api/agent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ message: text }), signal: request.signal });
      if (response.status === 401) { window.location.reload(); return; }
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || NETWORK_ERROR);
      if (controller.current === request) setMessages(previous => [...previous, { id: sequence.current++, role: "assistant", sections: result.sections }]);
    } catch (error) {
      if (controller.current === request) setMessages(previous => [...previous, { id: sequence.current++, role: "assistant", text: request.signal.aborted ? NETWORK_ERROR : error instanceof Error ? error.message : NETWORK_ERROR, error: true }]);
    } finally {
      clearTimeout(timeout);
      if (controller.current === request) { controller.current = null; setLoading(false); input.current?.focus(); }
    }
  }

  return <div className="fixed bottom-4 right-4 z-[70] font-[family-name:var(--font-sans)] sm:bottom-6 sm:right-6">
    {open && <section role="dialog" aria-label="Spyder assistant" onKeyDown={event => { if (event.key === "Escape") setOpen(false); }} className="mb-3 flex h-[min(720px,78dvh)] w-[min(700px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 shadow-2xl dark:border-slate-700 dark:bg-slate-950">
      <header className="flex shrink-0 items-center gap-3 bg-slate-900 px-4 py-3 text-white">
        <div className="rounded-xl bg-blue-600 p-2"><Bot size={22} /></div>
        <div className="min-w-0 flex-1"><h2 className="font-bold">Spyder Assistant</h2><p className="truncate text-xs text-slate-400">{session.companyName} · Company data assistant</p></div>
        <button type="button" onClick={clear} aria-label="Clear conversation" title="Clear conversation" className="rounded-lg p-2 hover:bg-slate-800"><Trash2 size={16} /></button>
        <button type="button" onClick={() => setOpen(false)} aria-label="Close assistant" className="rounded-lg p-2 hover:bg-slate-800"><X size={20} /></button>
      </header>
      <div ref={content} className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain p-4">
        {!messages.length && <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900"><Bot className="mb-3 text-blue-600" size={28} /><h3 className="font-bold text-slate-900 dark:text-white">Explore your security data</h3><p className="mt-2 text-sm leading-relaxed text-slate-500">Ask about CVEs, assets, code security, incidents, firewall, audits, alerts, settings, or your company profile.</p><div className="mt-4 flex flex-wrap gap-2">{["Show CVEs", "Attack surface assets", "Code security", "Recent incidents", "Security audits"].map(suggestion => <button type="button" key={suggestion} onClick={() => send(suggestion)} className="rounded-full border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 dark:border-blue-900">{suggestion}</button>)}</div></div>}
        <div role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions" className="space-y-4">
          {messages.map(message => message.role === "user" ? <div key={message.id} className="ml-auto w-fit max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-br-sm bg-blue-600 px-4 py-3 text-sm text-white">{message.text}</div> : <div key={message.id} className="rounded-2xl rounded-tl-sm border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"><div className="mb-3 flex items-center gap-2 text-xs font-bold text-blue-600"><Bot size={16} />Spyder</div>{message.error ? <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{message.text}</p> : message.sections && <ChatResults sections={message.sections} />}</div>)}
        </div>
        {loading && <div role="status" className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900"><Loader2 size={18} className="animate-spin text-blue-600" />Loading company data...</div>}
      </div>
      <form onSubmit={event => { event.preventDefault(); send(prompt); }} className="flex shrink-0 items-center gap-2 border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
        <input ref={input} value={prompt} onChange={event => setPrompt(event.target.value)} aria-label="Message the assistant" maxLength={2000} placeholder="Ask about CVEs, assets, incidents..." className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white" />
        <button type="submit" disabled={loading || !prompt.trim()} aria-label="Send message" className="rounded-xl bg-blue-600 p-3 text-white hover:bg-blue-700 disabled:opacity-40"><Send size={18} /></button>
      </form>
    </section>}
    <button type="button" onClick={() => setOpen(value => !value)} aria-label={open ? "Minimize assistant" : "Open assistant"} aria-expanded={open} className="ml-auto flex h-14 items-center justify-center gap-2 rounded-full bg-blue-600 px-4 text-white shadow-lg shadow-blue-600/25 hover:bg-blue-700">{open ? <X size={22} /> : <MessageSquare size={22} />}<span className="text-sm font-semibold">Ask Spyder</span></button>
  </div>;
}
