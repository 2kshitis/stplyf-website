"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Cloud, Check, Plus, Trash2, RefreshCw, ShieldCheck } from "lucide-react";
import styles from "./cloud.module.css";

type CloudTask = { id: string; title: string; done: boolean; created_at: string };
type ApiResult = { tasks?: CloudTask[]; task?: CloudTask; error?: string };

export default function CloudWorkflowsPage() {
  const [tasks, setTasks] = useState<CloudTask[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/workflows", { cache: "no-store" });
      const data = await response.json() as ApiResult;
      if (!response.ok) throw new Error(data.error ?? "Could not retrieve tasks.");
      setTasks(data.tasks ?? []);
      setMessage("");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Could not retrieve tasks.");
    } finally { setLoading(false); }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => { void reload(); });
    return () => window.cancelAnimationFrame(frame);
  }, [reload]);

  async function create(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!title.trim() || busy) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/workflows", {
        method: "POST", credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim() }),
      });
      const data = await response.json() as ApiResult;
      if (!response.ok) throw new Error(data.error ?? "Could not add task.");
      setTitle("");
      await reload();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not add task."); }
    finally { setBusy(false); }
  }

  async function change(task: CloudTask, remove = false) {
    if (busy) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/workflows/" + encodeURIComponent(task.id), {
        method: remove ? "DELETE" : "PATCH",
        credentials: "same-origin",
        ...(remove ? {} : { headers: { "Content-Type": "application/json" }, body: JSON.stringify({ done: !task.done }) }),
      });
      const data = await response.json() as ApiResult;
      if (!response.ok) throw new Error(data.error ?? "Could not update task.");
      await reload();
    } catch (error) { setMessage(error instanceof Error ? error.message : "Could not update task."); }
    finally { setBusy(false); }
  }

  return <main className={styles.page}>
    <header className={styles.nav}>
      <Link href="/account"><ArrowLeft size={17}/> Account</Link>
      <strong>Stp<span>LYF</span> / Cloud Flow</strong>
      <Link href="/workspace">Local tools</Link>
    </header>
    <div className={styles.wrap}>
      <p className={styles.eyebrow}><Cloud size={17}/> PRIVATE WORKSPACE</p>
      <h1>Cloud workflow.<br/><span>Everywhere you work.</span></h1>
      <p className={styles.description}>When customer accounts are enabled, your checklist will be stored securely in your StpLYF account and available across your signed-in devices.</p>
      <section className={styles.panel}>
        <div className={styles.heading}><h2>My tasks</h2><button type="button" disabled={loading||busy} onClick={()=>void reload()} aria-label="Refresh tasks"><RefreshCw size={18}/></button></div>
        {loading ? <p className={styles.muted} role="status">Loading your tasks…</p>
          : <div className={styles.items}>{tasks.map(task=><div className={styles.item} key={task.id}>
              <button type="button" disabled={busy} aria-label={task.done?"Mark incomplete":"Mark complete"} onClick={()=>void change(task)} className={task.done?styles.done:""}><Check size={17}/></button>
              <span className={task.done?styles.strike:""}>{task.title}</span>
              <button type="button" disabled={busy} onClick={()=>void change(task,true)} aria-label={"Delete "+task.title}><Trash2 size={16}/></button>
            </div>)}
            {tasks.length===0 && <p className={styles.muted}>No saved tasks yet.</p>}
          </div>}
        <form className={styles.add} onSubmit={event=>void create(event)}>
          <input placeholder="Add a task to your cloud workspace" aria-label="New task" value={title} onChange={event=>setTitle(event.target.value)} maxLength={160} required/>
          <button disabled={busy || loading || !title.trim()}><Plus size={17}/> Add</button>
        </form>
        {message && <p className={styles.error} role="alert">{message}</p>}
        <p className={styles.info}><ShieldCheck size={17}/> Account-based access and row-level security. No anonymous access.</p>
      </section>
      <p className={styles.muted}>Cloud workspaces are available with an active Starter, Professional, Business or Professional trial subscription. Until account enrollment opens, use the <Link href="/workspace">free local workspace</Link>.</p>
    </div>
  </main>;
}
