"use client";

import { useState } from "react";
import Link from "next/link";
import type { GuidanceOption } from "@/lib/teacher-activity-creator/guidance";
import { ThemeToggle } from "@/app/eleve/tableau-de-bord/theme-toggle";
import { AssignmentRecipients, type Recipient } from "../new/assignment-recipients";
import { assignGuidance } from "./actions";

const descriptions: Record<string,string> = {
  time_and_space: "Ordonner des événements ou les situer sur une carte.",
  establish_facts: "Identifier un fait précis à partir d’indices.",
  differences_and_similarities: "Comparer deux situations selon le même critère.",
  causes_and_consequences: "Distinguer ce qui explique un événement de ses effets.",
  changes_and_continuities: "Comparer un même aspect avant et après un événement.",
  relationships_between_facts: "Trouver ce qui relie plusieurs faits historiques.",
  causal_connections: "Expliquer comment un fait en entraîne un autre.",
};


const steps = ["Opération", "Notion historique", "Question", "Assignation"];

export function GuidancePicker({operations, questions, groups, target, initialQuestion, initialOperation, editId, initialGroups}: {
  operations: {id:string;label:string}[];
  questions: GuidanceOption[];
  groups: {id:string;name:string;studentCount:number}[];
  target: Recipient | null;
  initialQuestion?: string;
  initialOperation?: string;
  initialGroups?: string[];
  editId?: string;
}) {
  const initial = questions.find(q=>q.id===initialQuestion);
  const preset = questions.find(q => q.operationId === initialOperation)?.operationId;
  const [operation, setOperation] = useState<string | undefined>(initial?.operationId ?? preset);
  const [notion, setNotion] = useState(initial?.notionId);
  const [question, setQuestion] = useState(initial);
  const [student, setStudent] = useState(target);
  const [ids, setIds] = useState(target ? [target.groupId] : initialGroups ?? []);
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [saved,setSaved] = useState("");
  const [stage,setStage] = useState(initial ? 3 : preset ? 1 : 0);
  const matching = questions.filter(q=>q.operationId===operation);
  const notions = [...new Map(matching.map(q=>[q.notionId,q])).values()];
  const label = operations.find(o=>o.id===operation)?.label;
  const theme = notions.find(q=>q.notionId===notion)?.notion;
  const audience = student?.displayLabel ?? groups.filter(g=>ids.includes(g.id)).map(g=>g.name).join(", ");
  function go(index:number) {
    setError(""); setStage(index);
    window.scrollTo(0,0);
  }
  async function publish() {
    if (busy || !question || !ids.length) return;
    setBusy(true); setError("");
    try {
      setSaved(await assignGuidance(question.id, ids, student?.studentId, editId));
    } catch {
      setError("L’assignation a échoué. Vérifiez les destinataires et votre connexion, puis réessayez.");
    } finally { setBusy(false); }
  }
  const preview = "/teacher/activities/new/student-preview?individual=group&guidance=1&questionIds=" + encodeURIComponent(question?.id ?? "");
  return <main className="guide-builder">
    <header><h1>Guidage des opérations intellectuelles</h1><ThemeToggle/></header>
    <div className="gb-body">
      {saved ? <section className="gb-panel" role="status"><h2>{editId ? "Guidage modifié" : "Guidage assigné"}</h2>
        <p>{label} · {theme}</p><p>{audience}</p>
        <Link className="gb-main" href={"/teacher?matiere=histoire&activity="+saved}>Retour au tableau de bord →</Link></section> : <>
      <nav aria-label="Étapes de création">{steps.map((step,i)=>
        <button key={step} disabled={i>=stage || busy} aria-current={i===stage?"step":undefined} onClick={()=>go(i)}>
          <b>{i<stage?"✓":i+1}</b>{step}</button>)}</nav>
      <div className="gb-context">
        {stage>0 && <button disabled={busy} onClick={()=>go(stage-1)}>← Retour</button>}
        {target && <strong>Pour {target.displayLabel}</strong>}
        {stage>0 && <span>{label}{stage>1 && " · "+theme}</span>}
      </div>
      {stage===0 && <>
        <h2>Quelle opération souhaitez-vous travailler ?</h2>
        <div className="gb-options">{operations.map(({id,label},i)=>
          <button key={id} disabled={!questions.some(q=>q.operationId===id)} onClick={()=>{setOperation(id);setNotion(undefined);setQuestion(undefined);go(1);}}>
            <b>{i+1}</b><span>{label}<small>{descriptions[id]}</small></span><i>↗</i>
          </button>)}</div>
      </>}
      {stage===1 && <>
        <h2>Sur quelle notion portera la question de réinvestissement ?</h2>
        <div className="gb-options gb-notions">{notions.map(q=>{
          const count=matching.filter(m=>m.notionId===q.notionId).length;
          return <button key={q.notionId} onClick={()=>{setNotion(q.notionId);setQuestion(undefined);go(2);}}>
            <span>{q.notion}<small>{q.period.replace("-", "–")} · {count} question{count>1?"s":""}</small></span><i>↗</i>
          </button>;
        })}</div>
      </>}
      {stage===2 && <>
        <h2>Choisissez la question que l’élève résoudra seul</h2>
        <div className="gb-options gb-questions">{matching.filter(q=>q.notionId===notion).map((q,i)=>
          <button key={q.id} onClick={()=>{setQuestion(q);go(3);}}><b>{i+1}</b><span>{q.prompt}</span><i>↗</i></button>)}</div>
      </>}
      {stage===3 && question && <>
        <div className="gb-row"><h2>Le parcours de l’élève</h2>
          <a href={preview} target="_blank" rel="noopener">Aperçu élève ↗</a></div>
        <ol className="gb-plan">
          <li><b>1 · Je découvre</b>Exemple annoté<p>{question.model}</p></li>
          <li><b>2 · Je m’exerce</b>Classement guidé<p>{question.practice}</p></li>
          <li><b>3 · Je réinvestis</b>Question autonome<p>{question.prompt}</p></li>
        </ol>
        <section className="gb-panel">
          {target ? <p>Guidage individuel pour <strong>{target.displayLabel}</strong> · {groups.find(g=>g.id===target.groupId)?.name}</p>
            : <AssignmentRecipients groups={groups} groupIds={ids} student={student} onStudent={setStudent} onGroups={setIds} disabled={busy} editing={!!editId}/>}
          {error && <p role="alert">{error}</p>}
          <div className="gb-row"><a href={preview.replace("individual=group","individual=classroom")} target="_blank" rel="noopener">Lancer en mode classe ↗</a>
            <button className="gb-main" disabled={!ids.length||busy} onClick={publish}>{busy?"Enregistrement…":editId?"Enregistrer les modifications":student?"Assigner à l’élève":ids.length>1?"Assigner aux groupes":"Assigner le guidage"} →</button></div>
        </section>
      </>}
      </>}
    </div>
  </main>;
}
