"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import type { GuidancePlan } from "@/lib/teacher-activity-creator/guidance";
import { GuidanceContent } from "@/app/eleve/tableau-de-bord/section-a-report";
import { ThemeToggle } from "@/app/eleve/tableau-de-bord/theme-toggle";
import { StudentLogoutButton } from "@/app/eleve/logout-button";
import "@/app/eleve/tableau-de-bord/dashboard.css";
import "./lesson.css";

const phases = ["Je découvre", "Je m’exerce", "Je réinvestis"];

export function GuidanceLesson({plan, back, storageKey, children}: {
  plan: GuidancePlan; back:string; storageKey?:string; children:ReactNode;
}) {
  const [phase,setPhase] = useState(0);
  const [answers,setAnswers] = useState<number[]>([]);
  const [checked,setChecked] = useState(false);
  const [order,setOrder] = useState<number[]>([]);
  const {model, practice} = plan;
  const {labels, lines} = practice.card;
  const complete = labels.every((_,i)=>answers[i]===i);
  const success = checked && complete;
  const ready = labels.every((_,i)=>answers[i]>=0);

  useEffect(()=>{
    if (!storageKey) return;
    try {
      const saved = sessionStorage.getItem(storageKey);
      if (!saved) return;
      const value = JSON.parse(saved);
      if (![1,2].includes(value.phase) || !Array.isArray(value.answers) || !Array.isArray(value.order)
        || value.order.length !== lines.length || !lines.every((_,i)=>value.order.includes(i))) return;
      queueMicrotask(()=>{ setPhase(value.phase); setAnswers(value.answers); setOrder(value.order); });
    } catch { /* La navigation reste possible en mode privé. */ }
  },[storageKey,lines]);

  function store(step:number, choices:number[], sequence=order) {
    if (!storageKey) return;
    try { sessionStorage.setItem(storageKey,JSON.stringify({phase:step,answers:choices,order:sequence})); } catch { /* Facultatif. */ }
  }
  function move(step:number) {
    const sequence = order.length ? [...order] : lines.map((_,i)=>i);
    if (!order.length) {
      for (let i=sequence.length-1;i>0;i--) {
        const j=Math.floor(Math.random()*(i+1));
        [sequence[i],sequence[j]]=[sequence[j],sequence[i]];
      }
      setOrder(sequence);
    }
    store(step,answers,sequence);
    setPhase(step);
    window.scrollTo(0,0);
  }
  function choose(row:number, value:number) {
    const next = labels.map((_,i)=> i===row ? value : answers[i]===value ? answers[row] ?? -1 : answers[i] ?? -1);
    setAnswers(next); setChecked(false); store(phase,next);
  }
  if (phase===2) return children;
  return <main className="student-dashboard history-home lesson">
    <header><Link href={back}>← {storageKey?"Tableau de bord":"Retour au guidage"}</Link>
      <strong>Guidage de Socrato</strong><div className="dashboard-header-actions"><ThemeToggle/>{storageKey && <StudentLogoutButton/>}</div>
    </header>
    <div className="lesson-body">
      <ol className="lesson-steps">{phases.map((label,i)=><li key={label} aria-current={phase===i?"step":undefined}><b>{i<phase?"✓":i+1}</b>{label}</li>)}</ol>
      <div className="history-feature">
        <Image src="/logos/socrato-logo-v2.png" width={60} height={60} alt="" unoptimized/>
        <div><h1>{plan.label}</h1>
        <p>{phase===0?"Observe les couleurs et les mots encadrés pour voir comment la réponse est construite.":"Associe chaque extrait à son rôle dans la réponse."}</p></div>
      </div>
      <section className="history-card" key={phase}>
        {phase===0 ? <>
          <h2>{model.title}</h2>
          <GuidanceContent id={plan.operationId} sample={{card:model.card}}/>
        </>:<>
          <h2>{practice.title}</h2>
          {success ? <GuidanceContent id={plan.operationId} sample={{card:practice.card}}/> :
            <div className="lesson-matches">{order.map((row,i)=>{
              const correct=answers[row]===row;
              return <label key={row} data-valid={checked?correct:undefined}>
                <span>{lines[row].replace(/[[\]]/g,"")}</span>
                <select aria-label={"Rôle de l’extrait "+(i+1)} value={answers[row]??-1}
                  onChange={e=>choose(row,Number(e.target.value))}>
                  <option value={-1}>Choisis le rôle</option>
                  {labels.map((label,j)=><option key={j} value={j}>{label}</option>)}
                </select>
                {checked && <small>{correct?"✓ Bien placé":"À replacer"}</small>}
              </label>;
            })}</div>}
          <p role="status">{success?"Bravo ! Tu as bien organisé la réponse. À toi de résoudre une nouvelle question.":checked?"Relis les extraits à replacer. Tu peux aussi revoir l’exemple.":""}</p>
        </>}
      </section>
      <footer>
        {phase===1 && <button className="lesson-back" onClick={()=>move(0)}>← Revoir l’exemple</button>}
        {phase===0 ? <button className="history-action" onClick={()=>move(1)}>Je m’exerce →</button> :
          success ? <button className="history-action" onClick={()=>move(2)}>Je réinvestis →</button> :
          <button className="history-action" disabled={!ready} onClick={()=>setChecked(true)}>Vérifier mes réponses</button>}
      </footer>
    </div>
  </main>;
}
