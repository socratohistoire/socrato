"use client";

import { useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { advice, contexts, levels, validVerdict, type Entry, type Level, type Verdict } from "@/lib/history-diagnostics/diagnosis";
import { notions, type Notion } from "@/lib/history-diagnostics/rubrics";
import { saveVerdict, setActive, tryResponse } from "./actions";
import s from "./diagnostics.module.css";

type Props = { samples:Entry[]; rows:Entry[]; status:"offline"|"active"|"paused"; configured:boolean;
  questions:{id:string;prompt:string;notion:Notion}[] };
const cache = "socrato:diagnostics:simulations:v1";
function subscribe(refresh:()=>void) {
  window.addEventListener("storage",refresh);
  window.addEventListener(cache,refresh);
  return ()=>{ window.removeEventListener("storage",refresh);window.removeEventListener(cache,refresh); };
}
function snapshot() {
  try {return localStorage.getItem(cache) ?? "{}";} catch {return "{}";}
}
function savedReviews(json:string,samples:Entry[]): Record<string,Verdict> {
  try {
    const saved=JSON.parse(json);
    return Object.fromEntries(samples.filter(e=>validVerdict(saved?.[e.id],e.diagnostic)).map(e=>[e.id,saved[e.id]]));
  } catch {return {};}
}
const modes = { samples:"Simulations", rows:"Mes activités", lab:"Tester une réponse" };
type Mode = keyof typeof modes;
function changed(entry:Entry) {
  const d = entry.diagnostic.decision, v=entry.verdict;
  return v && (d.context!==v.context || d.reasoning!==v.reasoning || d.facts.some((level,i)=>level!==v.facts[i]));
}
function state(entry:Entry) {
  return !entry.verdict ? "À valider" : changed(entry) ? "Rectifié" : "Validé";
}

export function Workspace({samples,rows,status,configured,questions}:Props) {
  const router = useRouter();
  const [mode,setMode]=useState<Mode>(rows.length?"rows":"samples");
  const [notion,setNotion]=useState("");
  const [pending,setPending]=useState(false);
  const [id,setId]=useState("");
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState("");
  const local=savedReviews(useSyncExternalStore(subscribe,snapshot,()=>"{}"),samples);
  const [question,setQuestion]=useState(samples[0].diagnostic.questionId);
  const [answer,setAnswer]=useState("");
  const [trial,setTrial]=useState<Entry[]>([]);
  const all = mode==="samples" ? samples.map(e=>({...e,verdict:local[e.id]})) : mode==="rows" ? rows : trial;
  const group = all.filter(e=>!notion || e.diagnostic.notion===notion);
  const visible = group.filter(e=>!pending || !e.verdict);
  const selected = visible.find(e=>e.id===id) ?? visible[0];
  const position = visible.indexOf(selected);
  const count = group.filter(e=>e.verdict).length;
  function reset(){setId("");setError("");}
  async function run(action:()=>Promise<void>) {
    setBusy(true);setError("");
    try { await action(); } catch {setError("Opération impossible. Vérifie la connexion et réessaie.");}
    finally {setBusy(false);}
  }
  function save(entry:Entry, verdict:Verdict) {
    return run(async()=>{
      if (mode==="rows") {
        if (!await saveVerdict(entry.id,verdict,entry.verdict)) {
          setError("Ce diagnostic a changé. Actualise la page avant de réessayer."); return;
        }
        router.refresh();
      } else if (mode==="samples") {
        const updated = {...local,[entry.id]:verdict};
        localStorage.setItem(cache,JSON.stringify(updated));
        window.dispatchEvent(new Event(cache));
      } else setTrial([{...entry,verdict}]);
    });
  }
  return <div className={s.shell}>
    <div className={s.heading}>
      <div><p className={s.kicker}>Socrato Histoire · Section A</p><h1>Validation des diagnostics</h1></div>
      <span className={s.pilot}>Pilote · {questions.length} questions</span>
    </div>
    <nav className={s.tabs} aria-label="Source des réponses">
      {(Object.keys(modes) as Mode[]).map(key=><button key={key} disabled={busy} aria-pressed={key===mode} onClick={()=>{
        setMode(key);setPending(false);setNotion("");reset();
      }}>{modes[key]}</button>)}
    </nav>
    {mode==="rows" && <section className={s.notice}>
      {status==="offline" ? <p>La collecte est indisponible. Vérifie la connexion à la base de données et la migration du pilote. Les simulations restent accessibles.</p>
        : <><p>{status==="active"?"Collecte active":"Collecte en pause"}. Le pilote conserve les réponses écrites et leurs diagnostics pour tes activités uniquement. Les 300 derniers essais sont affichés sans nom. Une validation du dernier essai peut ajuster les révisions proposées, sans modifier la note.</p>
        <button disabled={busy || (!configured && status!=="active")} onClick={()=>run(async()=>{
          await setActive(status!=="active");router.refresh();
        })}>{status==="active"?"Mettre en pause":"Activer pour mes activités"}</button></>}
      {!configured && <p>L’analyse par IA est désactivée.</p>}
    </section>}
    {mode==="lab" ? <form className={s.lab} onSubmit={event=>{
      event.preventDefault();setTrial([]);
      void run(async()=>{
        const diagnostic=await tryResponse(question,answer);
        if (!diagnostic) {setError("Aucune observation exploitable. Vérifie la réponse et la configuration de l’IA.");return;}
        setTrial([{id:crypto.randomUUID(),diagnostic}]);
      });
    }}>
      <label>Question de la banque
        <select value={question} disabled={busy} onChange={e=>{setQuestion(e.target.value);setTrial([]);setAnswer("");reset();}}>
          {(Object.keys(notions) as Notion[]).map(key=><optgroup key={key} label={notions[key]}>
            {questions.filter(q=>q.notion===key).map(q=><option key={q.id} value={q.id}>{q.prompt}</option>)}
          </optgroup>)}
        </select>
      </label>
      <p>{questions.find(q=>q.id===question)?.prompt}</p>
      <label>Réponse fictive
        <textarea disabled={busy} rows={3} maxLength={2000} value={answer} placeholder="Écris une réponse sans nom ni renseignement personnel." onChange={e=>{setAnswer(e.target.value);setTrial([]);}}/>
      </label>
      <div className={s.line}><small>{configured?"Utilise l’API de correction. L’essai reste temporaire.":"Analyse IA désactivée. Utilise les simulations."}</small>
        <button className={s.primary} disabled={busy || !configured || !answer.trim()}>{busy?"Analyse en cours…":"Analyser avec Socrato"}</button></div>
    </form> : <div className={s.filters}>
      <select value={notion} aria-label="Filtrer par notion" disabled={busy} onChange={e=>{setNotion(e.target.value);reset();}}>
        <option value="">Toutes les notions</option>
        {Object.entries(notions).map(([k,label])=><option value={k} key={k}>{label}</option>)}
      </select>
      <label><input type="checkbox" disabled={busy} checked={pending} onChange={e=>{setPending(e.target.checked);reset();}}/> À valider seulement</label>
      <span>{count} / {group.length} examinés</span>
      {selected && <div className={s.arrows}>
        <button aria-label="Réponse précédente" disabled={busy || position===0} onClick={()=>{reset();setId(visible[position-1].id);}}>←</button>
        <b>{position+1} sur {visible.length}</b>
        <button aria-label="Réponse suivante" disabled={busy || position===visible.length-1} onClick={()=>{reset();setId(visible[position+1].id);}}>→</button>
      </div>}
    </div>}
    {error && <p role="alert" className={s.notice}>{error}</p>}
    {selected ? <Review key={selected.id+JSON.stringify(selected.verdict)} entry={selected} mode={mode} busy={busy} save={save}/>
      :mode!=="lab" && <p className={s.empty}>{group.length?"Toutes ces réponses ont été examinées.":"Aucune réponse disponible pour cette sélection."}</p>}
  </div>;
}

function Review({entry,mode,busy,save}:{entry:Entry;mode:Mode;busy:boolean;save:(entry:Entry,v:Verdict)=>Promise<void>}) {
  const d=entry.diagnostic;
  const [edit,setEdit]=useState(false);
  const [value,setValue]=useState<Verdict>(entry.verdict ?? {...d.decision,note:""});
  const v=edit?value:entry.verdict??d.decision;
  const [title,tip]=advice(d,v);
  const reading = v.context==="task" || v.context==="source";
  function level(label:string, original:Level, actual:Level, set:(v:Level)=>void) {
    return edit ? <select aria-label={label} value={actual} onChange={e=>set(e.target.value as Level)}>
      {Object.entries(levels).map(([key,text])=><option key={key} value={key}>{text}</option>)}
    </select> : <div className={s.level}><span data-level={actual}>{levels[actual]}</span>
      {original!==actual && <small>Initialement · {levels[original]}</small>}</div>;
  }
  return <>
    <div className={s.grid}>
      <article className={s.card}>
        <div className={s.line}><strong className={s.kicker}>{notions[d.notion]}</strong><span className={s.tag}>{mode==="samples"?"Cas fictif":mode==="lab"?"Essai privé":"Essai "+d.attempt}</span></div>
        <h2>{d.question}</h2>
        <div className={s.answer}>
          <h3>Réponse de l’élève</h3>
          <blockquote>{d.answer}</blockquote>
        </div>
        <p className={s.muted}>{d.helped?"Après accompagnement":"Premier essai sans indice"}{entry.date && " · "+new Date(entry.date).toLocaleDateString("fr-CA")}</p>
        <div className={s.advice}><strong>{title}</strong><p>{tip}</p></div>
        {entry.history?.length ? <details><summary>Indices sur plusieurs questions</summary>{entry.history.map(line=><p key={line}>{line}</p>)}</details>:null}
      </article>
      <article className={s.card}>
        <div className={s.line}><h2>Diagnostic de Socrato</h2><span role="status" className={s.tag}>{state(entry)}</span></div>
        <h3>Connaissances historiques</h3>
        {d.parts.map((part,i)=><div className={s.finding} key={part.criterion}>
          <div><strong>{part.topic}</strong>{d.parts.some((other,j)=>j!==i && other.topic===part.topic) && <p>{part.criterion}</p>}{part.quote && <p>« {part.quote} »</p>}</div>
          {level(part.criterion,d.decision.facts[i],v.facts[i],l=>setValue({...value,facts:value.facts.map((x,j)=>i===j?l:x)}))}
        </div>)}
        <h3>Opération intellectuelle</h3>
        <div className={s.finding}><div><strong>{d.operation}</strong>{d.reasoningQuote && <p>« {d.reasoningQuote} »</p>}</div>
          {level(d.operation,d.decision.reasoning,v.reasoning,l=>setValue({...value,reasoning:l}))}</div>
        <div className={s.context}><strong>Indice de lecture</strong>
          {edit ? <select aria-label="Indice de lecture" value={v.context} onChange={e=>setValue({...value,context:e.target.value as Verdict["context"]})}>
            {Object.entries(contexts).map(([key,text])=><option key={key} value={key}>{text}</option>)}</select>
            : <span>{contexts[v.context]}</span>}
          {v.context!==d.decision.context && <small>Initialement · {contexts[d.decision.context]}</small>}
          {d.contextQuote && <p>« {d.contextQuote} »</p>}
          {reading && <small>À vérifier avant de conclure sur l’opération.</small>}
        </div>
        {edit?<label>Note de validation <textarea value={value.note} maxLength={500} rows={2} onChange={e=>setValue({...value,note:e.target.value})}/></label>:entry.verdict?.note && <p>{entry.verdict.note}</p>}
        <div className={s.actions}>
          {mode==="samples" && entry.verdict && !edit && <button onClick={()=>{
            const previous=savedReviews(snapshot(),[entry]);
            if (previous[entry.id]) {
              const data=JSON.parse(snapshot());
              delete data[entry.id];
              localStorage.setItem(cache,JSON.stringify(data));
              window.dispatchEvent(new Event(cache));
            }
          }}>Réinitialiser ce cas</button>}
          {edit ? <>
            <button disabled={busy} onClick={()=>{setValue(entry.verdict??{...d.decision,note:""});setEdit(false);}}>Annuler</button>
            <button className={s.primary} disabled={busy} onClick={async()=>{if(entry.verdict && JSON.stringify(entry.verdict)===JSON.stringify(value))setEdit(false);else await save(entry,value);}}>Enregistrer</button>
          </> : <>
            <button disabled={busy} onClick={()=>setEdit(true)}>Rectifier</button>
            {!entry.verdict && <button className={s.primary} disabled={busy} onClick={()=>save(entry,value)}>✓ Valider le diagnostic</button>}
          </>}
        </div>
      </article>
    </div>
    <p className={s.foot}>{mode==="samples"?"Réponses et diagnostics simulés. Les validations restent dans ce navigateur. ":""}Les simulations ne modifient aucun bilan.</p>
  </>;
}
