"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Send, Sparkles, ShieldCheck } from "lucide-react";
import styles from "./studio.module.css";

type Message = { id: number; role: "user" | "assistant"; text: string };
type Status = { live?: boolean; quotaType?: string; notice?: string };
type ResponseData = { answer?: string; error?: string; usage?: { remaining?: number; limit?: number } };

export default function AiStudioPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [remaining, setRemaining] = useState<number | null>(null);
  const [working, setWorking] = useState(false);

  const statusCheck = useCallback(async () => {
    try {
      const response = await fetch("/api/ai/chat", { cache: "no-store" });
      if (response.ok) setStatus(await response.json() as Status);
      else setStatus({ live: false });
    } catch { setStatus({ live: false }); }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => { void statusCheck(); });
    return () => window.cancelAnimationFrame(frame);
  }, [statusCheck]);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const prompt = message.trim();
    if (!prompt || working || !status?.live) return;
    setWorking(true); setError(""); setMessage("");
    setMessages(previous => [...previous, { id: Date.now(), role: "user", text: prompt }]);
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: prompt }),
      });
      const data = await response.json() as ResponseData;
      if (typeof data.usage?.remaining === "number") setRemaining(data.usage.remaining);
      if (!response.ok || !data.answer) throw new Error(data.error ?? "Unable to receive an answer.");
      setMessages(previous => [...previous, { id: Date.now() + 1, role: "assistant", text: data.answer as string }]);
    } catch (err) { setError(err instanceof Error ? err.message : "Unable to receive an answer."); }
    finally { setWorking(false); }
  }

  return <main className={styles.page}>
    <header className={styles.nav}><Link href="/account"><ArrowLeft size={17}/> Account</Link><strong>Stp<span>LYF</span> Intelligence</strong><Link href="/pricing">Plans</Link></header>
    <div className={styles.wrap}>
      <div className={styles.heading}><span><Sparkles size={17}/> AI WORKSPACE</span><h1>Ask intelligently.<br/><em>Work purposefully.</em></h1>
        <p>The future StpLYF authenticated AI assistant. Messages are sent to an AI provider only after you submit them and the service is enabled.</p>
      </div>
      <section className={styles.panel}>
        <div className={styles.panelTop}>
          <strong>StpLYF Intelligence</strong>
          <span>{status?.live ? "Online (account required)" : "Coming soon"}</span>
        </div>
        <div className={styles.messages} role="log" aria-live="polite" aria-label="AI conversation">
          {messages.length === 0 && <p className={styles.muted}>No conversation yet. Cloud AI requires a verified account and an active trial or subscription.</p>}
          {messages.map(item => <div className={item.role==="user"?styles.user:styles.assistant} key={item.id}>
            <small>{item.role==="user"?"You":"StpLYF"}</small><p>{item.text}</p>
          </div>)}
          {working && <p role="status" className={styles.muted}>Requesting a response…</p>}
        </div>
        <form className={styles.form} onSubmit={event=>void send(event)}>
          <input aria-label="Message to StpLYF AI" placeholder={status?.live ? "Ask a business question…" : "Live AI not enabled yet"} value={message} maxLength={2000} onChange={event=>setMessage(event.target.value)} disabled={!status?.live || working}/>
          <button disabled={!status?.live || working || !message.trim()} aria-label="Send message"><Send size={19}/></button>
        </form>
        {error && <p className={styles.error} role="alert">{error}</p>}
        <p className={styles.muted}>{remaining!==null?"Monthly remaining requests: "+remaining+". ":""}{status?.notice ?? "Checking AI availability…"}</p>
      </section>
      <p className={styles.disclaimer}><ShieldCheck size={16}/> Do not send confidential business information. This beta does not store conversations. Failed AI requests are refunded when possible; an interrupted refund may still count.</p>
    </div>
  </main>;
}
