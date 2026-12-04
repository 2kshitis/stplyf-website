"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, LockKeyhole, LogOut, ShieldCheck, Sparkles } from "lucide-react";
import styles from "./account.module.css";

type Status = { authConfigured: boolean; registrationOpen: boolean; trialOpen: boolean; paymentsEnabled: boolean };
type Account = {
  authenticated: boolean;
  user?: { id: string; email: string };
  entitlement?: { plan: string; access: string; expiresAt: string | null; monthlyAiMessages: number };
  subscription?: { status: string; trialEndsAt: string | null; trialUsedAt: string | null };
  aiUsage?: { periodStart: string; used: number; limit: number; remaining: number };
};

const unavailable = "Customer accounts and seven-day trial activation will open after secure infrastructure is connected.";

export default function AccountPage() {
  const [status, setStatus] = useState<Status | null>(null);
  const [account, setAccount] = useState<Account | null>(null);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const [statusResult, accountResult] = await Promise.all([
        fetch("/api/account/status", { cache: "no-store" }),
        fetch("/api/account/me", { cache: "no-store" }),
      ]);
      if (!statusResult.ok) throw new Error("Status unavailable");
      setStatus(await statusResult.json() as Status);
      if (accountResult.ok) setAccount(await accountResult.json() as Account);
      else setAccount({ authenticated: false });
    } catch {
      setStatus({ authConfigured: false, registrationOpen: false, trialOpen: false, paymentsEnabled: false });
      setAccount({ authenticated: false });
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => { void refresh(); });
    return () => window.cancelAnimationFrame(frame);
  }, [refresh]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/account/" + mode, {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result: { error?: string; message?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to complete your request.");
      setPassword("");
      if (mode === "signup") {
        setMessage(result.message ?? "Check your email to verify your account.");
        setMode("login");
      } else {
        setMessage("Signed in successfully.");
        await refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Request failed.");
    } finally { setBusy(false); }
  }

  async function activateTrial() {
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/account/trial", { method: "POST", credentials: "same-origin" });
      const result: { error?: string } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Unable to activate trial.");
      setMessage("Your Professional trial has started.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to activate trial.");
    } finally { setBusy(false); }
  }

  async function cancelTrial() {
    if (!window.confirm("End your Professional trial now? You cannot restart the one-time free trial.")) return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/account/trial/cancel", {
        method: "POST", credentials: "same-origin",
      });
      const result: { error?: string; canceled?: boolean } = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Could not end the trial.");
      setMessage(result.canceled
        ? "Your Professional trial has ended. Free access remains available."
        : "No active Professional trial was found.");
      await refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Unable to end the trial.");
    } finally { setBusy(false); }
  }

  async function logout() {
    setBusy(true);
    try {
      await fetch("/api/account/logout", { method: "POST", credentials: "same-origin" });
      setPassword(""); setMessage("Signed out."); await refresh();
    } catch { setMessage("Unable to sign out. Please try again."); }
    finally { setBusy(false); }
  }

  const signedIn = account?.authenticated === true;
  const canStart = signedIn && status?.trialOpen && account?.subscription?.status === "none" && !account.subscription.trialUsedAt;
  return <main className={styles.page}>
    <header className={styles.nav}>
      <Link href="/"><ArrowLeft size={17}/> StpLYF Home</Link>
      <strong>Stp<span>LYF</span> Accounts</strong>
      <Link href="/pricing">View plans</Link>
    </header>
    <div className={styles.wrap}>
      <section className={styles.intro}>
        <p className={styles.eyebrow}>CUSTOMER WORKSPACE</p>
        <h1>One account.<br/><span>More possibilities.</span></h1>
        <p>Secure access and the upcoming seven-day Professional trial. No payment information is requested here.</p>
        <div className={styles.notice}><ShieldCheck size={22}/><span>Our trial is <strong>7 days free</strong>. We do not automatically bill after it ends. Paid subscriptions require a separate opt-in.</span></div>
      </section>
      <section className={styles.panel} aria-labelledby="account-heading">
        <h2 id="account-heading">{signedIn ? "Your account" : "Account access"}</h2>
        {!status ? <p role="status">Checking account availability…</p> : !status.authConfigured ?
          <div className={styles.state}><LockKeyhole size={32}/><h3>Customer registration is coming soon</h3><p>{unavailable}</p><Link href="/workspace" className={styles.secondary}>Use the free browser workspace</Link></div>
          : signedIn ? <>
            <p className={styles.email}>{account.user?.email}</p>
            <div className={styles.summary}>
              <div><span>Current plan</span><strong>{account.entitlement?.plan ?? "Free"}</strong></div>
              <div><span>Access type</span><strong>{account.entitlement?.access ?? "free"}</strong></div>
              <div><span>AI requests used this month</span><strong>{account.aiUsage?.used ?? 0} / {account.aiUsage?.limit ?? 0}</strong></div>
              <div><span>AI requests remaining</span><strong>{account.aiUsage?.remaining ?? 0}</strong></div>
            </div>
            {account.entitlement?.expiresAt && <p className={styles.expiry}>Access ends: {new Date(account.entitlement.expiresAt).toLocaleString()}</p>}
            {status.trialOpen && <button className={styles.primary} disabled={!canStart || busy} onClick={()=>void activateTrial()}><Sparkles size={18}/> Start 7-day Professional trial</button>}
            {account.subscription?.trialUsedAt && <p className={styles.note}>This account has already used its one-time trial.</p>}
            {account.entitlement?.access === "trial" && <button className={styles.secondary} disabled={busy} onClick={()=>void cancelTrial()}>End free trial now</button>}
            {!status.trialOpen && <p className={styles.note}>Professional trial registration is not open yet.</p>}
            <p className={styles.note}>Your account tools</p>
            <Link className={styles.secondary} href="/cloud-workflows">Open cloud workflows</Link>
            <Link className={styles.secondary} href="/ai-studio">Open AI Studio</Link>
            <button className={styles.secondary} disabled={busy} onClick={()=>void logout()}><LogOut size={17}/> Sign out</button>
          </> : <>
            <div className={styles.mode}>
              <button type="button" className={mode==="login"?styles.selected:""} onClick={()=>{setMode("login");setMessage("");}}>Sign in</button>
              <button type="button" className={mode==="signup"?styles.selected:""} onClick={()=>{setMode("signup");setMessage("");}} disabled={!status.registrationOpen}>Sign up</button>
            </div>
            {!status.registrationOpen && <p className={styles.note}>New registrations are not available yet.</p>}
            <form className={styles.form} onSubmit={event=>void submit(event)}>
              <label>Email address<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={event=>setEmail(event.target.value)} placeholder="you@company.com"/></label>
              <label>Password<input type="password" autoComplete={mode==="login"?"current-password":"new-password"} minLength={12} required value={password} onChange={event=>setPassword(event.target.value)} placeholder="At least 12 characters"/></label>
              <button className={styles.primary} disabled={busy || (mode==="signup"&&!status.registrationOpen)}>{busy?"Working…":mode==="login"?"Sign in":"Create account"}</button>
            </form>
            <p className={styles.note}>Use a verified email. Passwords are handled by the identity provider, not stored in this website repository.</p>
          </>}
        {message && <p className={styles.feedback} role="status"><CheckCircle2 size={17}/>{message}</p>}
      </section>
    </div>
    <footer className={styles.footer}><Link href="/pricing">Subscription terms</Link> · <Link href="/workspace">Browser workspace</Link> · No active billing</footer>
  </main>;
}
