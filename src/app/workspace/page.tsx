"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, BarChart3, BookOpen, CheckCircle2, Download, FileText, Plus, Sparkles, Trash2, Workflow } from "lucide-react";
import styles from "./workspace.module.css";

type Tab = "data" | "flow" | "knowledge" | "assistant";
type Task = { id: string; title: string; done: boolean };
type DataSet = { headers: string[]; rows: string[][]; name: string };

const initialTasks: Task[] = [
  { id: "1", title: "Capture the customer request", done: false },
  { id: "2", title: "Review requirements and assign an owner", done: false },
  { id: "3", title: "Prepare a response and request approval", done: false },
  { id: "4", title: "Deliver the result and log the outcome", done: false },
];

function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (quoted && text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = !quoted;
    } else if (char === "," && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((char === "\n" || char === "\r") && !quoted) {
      if (char === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some(Boolean)) rows.push(row);
      row = []; cell = "";
    } else cell += char;
  }
  if (quoted) throw new Error("Your CSV contains an unclosed quotation mark.");
  row.push(cell.trim());
  if (row.some(Boolean)) rows.push(row);
  return rows;
}

const formatter = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 });

function summarize(numbers: number[]) {
  const sum = numbers.reduce((a, b) => a + b, 0);
  const sorted = [...numbers].sort((a, b) => a - b);
  return {
    count: numbers.length,
    sum, mean: numbers.length ? sum / numbers.length : 0,
    min: sorted[0] ?? 0, max: sorted[sorted.length - 1] ?? 0,
  };
}

export default function Workspace() {
  const [tab, setTab] = useState<Tab>("data");
  const [data, setData] = useState<DataSet | null>(null);
  const [dataError, setDataError] = useState("");
  const [column, setColumn] = useState("");
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [taskInput, setTaskInput] = useState("");
  const [knowledge, setKnowledge] = useState<{ name: string; text: string }[]>([]);
  const [knowledgeQuery, setKnowledgeQuery] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // Restore browser storage after hydration; avoid synchronous effect updates.
    const frame = window.requestAnimationFrame(() => {
      try {
        const saved = localStorage.getItem("stplyf-flow-v1");
        if (saved) {
          const parsed: unknown = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.every(item => item && typeof item.id === "string" && typeof item.title === "string" && typeof item.done === "boolean")) {
            setTasks(parsed.slice(0, 40));
          }
        }
      } catch { /* Storage may be unavailable. */ }
      setReady(true);
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    if (ready) {
      try { localStorage.setItem("stplyf-flow-v1", JSON.stringify(tasks)); }
      catch { /* Private browsing may disable storage. */ }
    }
  }, [tasks, ready]);

  const numericColumns = useMemo(() => {
    if (!data) return [];
    return data.headers.filter((_, i) => data.rows.some(row => row[i]?.trim() !== "" && Number.isFinite(Number(row[i]))));
  }, [data]);

  const activeColumn = numericColumns.includes(column) ? column : numericColumns[0] ?? "";
  const values = useMemo(() => {
    if (!data) return [];
    const i = data.headers.indexOf(activeColumn);
    if (i === -1) return [];
    return data.rows.map(row => row[i]?.replace(/,/g, "").trim() ?? "")
      .filter(v => v !== "" && Number.isFinite(Number(v))).map(Number);
  }, [data, activeColumn]);
  const stats = summarize(values);

  const searchHits = useMemo(() => {
    const words = knowledgeQuery.trim().toLowerCase().split(/\s+/).filter(w => w.length > 2).slice(0, 8);
    if (!words.length) return [];
    return knowledge.flatMap(doc => doc.text.split(/(?<=[.!?])\s+|\n+/).filter(Boolean)
      .map((excerpt, i) => ({ name: doc.name, excerpt: excerpt.slice(0, 360), score: words.filter(w => excerpt.toLowerCase().includes(w)).length, id: i }))
      .filter(x => x.score > 0)).sort((a, b) => b.score - a.score).slice(0, 8);
  }, [knowledge, knowledgeQuery]);

  async function loadCSV(file?: File) {
    if (!file) return;
    setDataError("");
    if (file.size > 2_000_000) { setDataError("Use a CSV file smaller than 2 MB."); return; }
    try {
      const rows = parseCSV(await file.text());
      if (rows.length < 2) throw new Error("Include a header row and at least one data row.");
      const headers = rows[0].map((h, i) => h || "Column " + (i + 1));
      if (headers.length > 80 || rows.length > 10001) throw new Error("Limit files to 80 columns and 10,000 rows.");
      setData({ name: file.name, headers, rows: rows.slice(1).map(r => headers.map((_, i) => r[i] ?? "")) });
      setColumn("");
    } catch (e) { setDataError(e instanceof Error ? e.message : "Unable to read CSV."); }
  }

  async function loadDocuments(files: FileList | null) {
    if (!files) return;
    const additions = await Promise.all(Array.from(files).slice(0, 5).filter(f => f.size <= 250_000 && /\.(txt|md|csv)$/i.test(f.name))
      .map(async f => ({ name: f.name, text: (await f.text()).slice(0, 250_000) })));
    setKnowledge(prev => [...prev, ...additions].slice(0, 10));
  }

  function downloadReport() {
    const report = { file: data?.name, generated: new Date().toISOString(), column: activeColumn, ...stats, rows: data?.rows.length ?? 0 };
    const url = URL.createObjectURL(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = "stplyf-data-report.json"; a.click();
    URL.revokeObjectURL(url);
  }

  function respond() {
    const q = question.toLowerCase();
    let result = "";
    if (/\b(data|sales|revenue|csv|report)\b/.test(q)) {
      result = data ? "Your loaded dataset has " + data.rows.length + " rows and " + data.headers.length + " columns. " + (activeColumn ? "For " + activeColumn + ", the numeric average is " + formatter.format(stats.mean) + "." : "Load a numeric column to calculate statistics.") : "Load a CSV file in the Data tab to analyze your actual numbers.";
    } else if (/\b(task|workflow|automate|process)\b/.test(q)) {
      result = "Your workflow has " + tasks.length + " steps, with " + tasks.filter(t => t.done).length + " completed. Use the Flow tab to add steps, mark progress or reset the process.";
    } else if (/\b(document|knowledge|find|search)\b/.test(q)) {
      result = knowledge.length ? "Search your " + knowledge.length + " locally loaded document(s) in Knowledge. Results show matching excerpts and their source file." : "Upload .txt or .md documents in the Knowledge tab and search their contents locally.";
    } else {
      result = "I can guide you through this local workspace. Try: 'Analyze my sales CSV', 'Show workflow progress', or 'Search my documents'. This guided assistant does not use a generative AI model.";
    }
    setAnswer(result);
  }

  const tabs: { id: Tab; label: string; icon: typeof BarChart3 }[] = [
    { id: "data", label: "Data", icon: BarChart3 },
    { id: "flow", label: "Flow", icon: Workflow },
    { id: "knowledge", label: "Knowledge", icon: BookOpen },
    { id: "assistant", label: "Assistant", icon: Sparkles },
  ];

  return <main className={styles.workspace}>
    <header className={styles.top}>
      <Link href="/" className={styles.back}><ArrowLeft size={17}/> Back to StpLYF</Link>
      <span className={styles.brand}>Stp<span>LYF</span> / Workspace</span>
      <span className={styles.pill}>LOCAL WORKSPACE · BETA</span>
    </header>
    <div className={styles.wrap}>
      <div className={styles.intro}>
        <p className={styles.eyebrow}>YOUR INTELLIGENT WORKSPACE</p>
        <h1>Do more. <span>With less friction.</span></h1>
        <p>Try real, browser-based data analysis, workflow tracking and document search. Your uploaded files stay in this browser tab.</p>
      </div>
      <nav className={styles.tabs} aria-label="Workspace tools">
        {tabs.map(({id,label,icon:Icon}) => <button key={id} type="button" aria-current={tab===id?"page":undefined} className={tab===id?styles.active:""} onClick={()=>setTab(id)}><Icon size={18}/>{label}</button>)}
      </nav>
      <section className={styles.panel}>
        {tab==="data" && <>
          <div className={styles.panelTitle}><BarChart3/><div><h2>StpLYF Data</h2><p>Upload CSV, explore statistics and export a report.</p></div></div>
          <label className={styles.drop}>Choose a CSV file (up to 2 MB)<input type="file" accept=".csv,text/csv" onChange={e=>void loadCSV(e.target.files?.[0])}/></label>
          {dataError && <p role="alert" className={styles.error}>{dataError}</p>}
          {data && <>
            <p className={styles.info}><CheckCircle2 size={17}/> {data.name}: {data.rows.length} rows · {data.headers.length} columns</p>
            <div className={styles.controls}><label>Numeric column <select value={activeColumn} onChange={e=>setColumn(e.target.value)}>{numericColumns.length ? numericColumns.map(h=><option key={h}>{h}</option>) : <option value="">No numeric columns</option>}</select></label><button className={styles.secondary} type="button" onClick={downloadReport}><Download size={16}/> Export report</button></div>
            <div className={styles.metrics}>{([{label:"Numeric values",value:stats.count},{label:"Sum",value:stats.sum},{label:"Average",value:stats.mean},{label:"Maximum",value:stats.max}] as const).map(s=><div key={s.label}><span>{s.label}</span><strong>{formatter.format(s.value)}</strong></div>)}</div>
            {values.length>0 && <div className={styles.chart} aria-label="First 20 numeric values, bar chart">{values.slice(0,20).map((v,i)=><div key={i} title={formatter.format(v)} style={{height: Math.max(3,Math.abs(v)/(Math.max(...values.slice(0,20).map(Math.abs))||1)*100)+"%"}}/>)}</div>}
            <div className={styles.tableScroll}><table><thead><tr>{data.headers.slice(0,15).map((h,i)=><th key={i}>{h}</th>)}</tr></thead><tbody>{data.rows.slice(0,10).map((row,i)=><tr key={i}>{row.slice(0,15).map((c,j)=><td key={j}>{c}</td>)}</tr>)}</tbody></table></div>
            <p className={styles.muted}>Preview: first 10 rows and 15 columns. Statistics use numeric values in the selected column.</p>
          </>}
        </>}
        {tab==="flow" && <>
          <div className={styles.panelTitle}><Workflow/><div><h2>StpLYF Flow</h2><p>Track a repeatable process. Steps are saved on this device.</p></div></div>
          <div className={styles.progress}><div style={{width: (tasks.length?tasks.filter(t=>t.done).length/tasks.length*100:0)+"%"}}/></div>
          <p className={styles.info}>{tasks.filter(t=>t.done).length} of {tasks.length} steps complete</p>
          <div className={styles.taskList}>{tasks.map(task=><div key={task.id} className={styles.task}><label><input type="checkbox" checked={task.done} onChange={e=>setTasks(prev=>prev.map(t=>t.id===task.id?{...t,done:e.target.checked}:t))}/><span className={task.done?styles.completed:""}>{task.title}</span></label><button aria-label={"Remove "+task.title} onClick={()=>setTasks(prev=>prev.filter(t=>t.id!==task.id))}><Trash2 size={16}/></button></div>)}</div>
          <form className={styles.inputRow} onSubmit={e=>{e.preventDefault();if(taskInput.trim()&&tasks.length<40){setTasks(prev=>[...prev,{id:crypto.randomUUID(),title:taskInput.trim().slice(0,160),done:false}]);setTaskInput("");}}}><input aria-label="New step" placeholder="Add a workflow step..." maxLength={160} value={taskInput} onChange={e=>setTaskInput(e.target.value)}/><button type="submit" disabled={!taskInput.trim()||tasks.length>=40}><Plus size={17}/> Add step</button></form>
          <button type="button" className={styles.secondary} onClick={()=>setTasks(initialTasks)}>Restore sample workflow</button>
        </>}
        {tab==="knowledge" && <>
          <div className={styles.panelTitle}><FileText/><div><h2>StpLYF Knowledge</h2><p>Search excerpts across your local text and Markdown files.</p></div></div>
          <label className={styles.drop}>Choose text documents (.txt, .md, .csv, up to 250 KB each)<input type="file" multiple accept=".txt,.md,.csv,text/plain,text/markdown,text/csv" onChange={e=>void loadDocuments(e.target.files)}/></label>
          <div className={styles.chips}>{knowledge.map((d,i)=><span key={i}><FileText size={13}/>{d.name}<button aria-label={"Remove "+d.name} onClick={()=>setKnowledge(prev=>prev.filter((_,j)=>i!==j))}>×</button></span>)}</div>
          <input className={styles.search} placeholder="Search words in your documents..." aria-label="Search documents" value={knowledgeQuery} onChange={e=>setKnowledgeQuery(e.target.value)}/>
          {searchHits.map(hit=><article className={styles.hit} key={hit.name+hit.id}><strong>{hit.name}</strong><p>{hit.excerpt}</p></article>)}
          {knowledgeQuery && searchHits.length===0 && <p className={styles.muted}>No matching text found. This is keyword search, not semantic AI retrieval.</p>}
        </>}
        {tab==="assistant" && <>
          <div className={styles.panelTitle}><Sparkles/><div><h2>StpLYF Assistant</h2><p>Ask about the datasets, workflow and documents in this browser.</p></div></div>
          <form className={styles.inputRow} onSubmit={e=>{e.preventDefault();respond();}}><input value={question} onChange={e=>setQuestion(e.target.value)} maxLength={300} placeholder="What can I do with my CSV?" aria-label="Question"/><button disabled={!question.trim()}>Ask</button></form>
          {answer && <div className={styles.hit} role="status">{answer}</div>}
          <p className={styles.muted}>Guided, rule-based assistant; it does not call a live AI model. For privacy, no content is sent to a server.</p>
        </>}
      </section>
      <p className={styles.foot}>Beta tools · No user accounts, cloud storage or live AI yet · Do not use for confidential information.</p>
    </div>
  </main>;
}
