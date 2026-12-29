import type { Batch, Progress } from "../../lib/francais/batch";
import { Fragment, useState } from "react";
import { fullArgument, contentTitle, languageLabels, selected, targets } from "../../lib/francais/targets";
import { isThird } from "../../lib/francais/third";
import { names, expectations, type Genre, criteria, scales, words, type Review } from "../../lib/francais/model";
import { defaults, errorNames, languageCounts, groups, roles, sourceNote, type Part, type Section, type Step, type Guidance } from "../../lib/francais/revision";
import { Icon } from "./icons";
import { Rubric } from "./rubric";
import "./revision.css";

const labels = { structure: "Mon argumentation", language: "Ma langue" };
const actions = { structure: "Analyser mon argumentation", language: "Corriger ma langue" };
const reopen = { structure: "Revoir mon argumentation", language: "Revoir ma langue" };
const verifyLabels = { structure: "Vérifier mon argumentation", language: "Vérifier ma langue" };
const steps = ["structure", "language"] as const;
export const tone = (section: Section, part: Part) =>
  section.kind === "argument" ? ["argument","support","explanation","link"].indexOf(part.role)
    : (groups[section.kind] as readonly string[]).indexOf(part.role);

function topic(genre:Genre, g:Guidance) {
  return !selected(g,"A") ? targets.C : !selected(g,"C") ? targets.A : contentTitle[genre];
}
export function Journey({options,batch,review,loading,genre="opinion"}:{
  genre?:Genre;
  options:Guidance;batch:Batch;review:Review|null;loading:Step|null;
}) {
  const track = ["Rédaction",...(options.structure?[fullArgument(genre,options)?"Argumentation":"Contenu"]:[]),...(options.language?["Langue"]:[]),"Bilan"];
  const current = batch.finished ? track.length-1 : !loading && !review?.stages ? 0 :
    options.structure && !review?.stages?.language && !batch.complete && loading !== "language" ? 1 : track.length-2;
  return <ol className="fr-journey" aria-label="Mon parcours">
    {track.map((label,i)=><li key={label} aria-current={i===current?"step":undefined}
      className={i<current?"done":i===current?"now":""}>
      <span>{i<current?<Icon name="check" size={14}/>:i+1}</span>{label}
    </li>)}
  </ol>;
}
export type Selection = { section: number; part: number };
export function firstDifficulty(review: Review | null, step: Step): Selection {
  const list = review?.stages?.structure?.sections ?? [];
  if (step === "structure") {
    for (const status of ["improve", "verify", "advice"]) {
      const section = list.findIndex(s => s.parts.some(p => p.status === status));
      if (section >= 0) return { section, part: list[section].parts.findIndex(p => p.status === status) };
    }
  }
  return { section: 0, part: 0 };
}
type Options = {
  guidance?: Guidance; genre?:Genre;
  step: Step;
  review: Review | null;
  batch: Batch;
  loading: Step | null;
  selectStep: (s: Step) => void;
  report: () => void;
  edit: () => void;
  verify: () => void;
  decide: (id: string, choice: "kept" | "added") => void;
};
export function RevisionActions({classroom=false, guidance = defaults, genre="opinion", step, review, batch, loading, selectStep, verify, report, disabled}: Options & {disabled: boolean; classroom?: boolean}) {
  const argument=fullArgument(genre,guidance);
  const all = steps.filter(s => guidance[s] && (!classroom || s === batch.active || (s === "language" && !batch.locked)));
  const {active, total, addressed, complete, locked} = batch;
  const revising = !!review?.stages?.[active] && !complete;
  if (batch.finished) return <div className="fr-actions">
    <button className="primary" type="button" onClick={report} disabled={disabled}>{classroom ? "Voir le bilan de la classe" : "Consulter mon bilan"} <Icon name="arrow" size={17}/></button>
  </div>;
  return <>
    {step === active && revising && total > 0 && <div className="fr-progress" role="status">
      <span>{active === "structure" ? topic(genre,guidance) : "Langue"} · {addressed} sur {total} {total === 1 ? "passage traité" : "passages traités"}</span>
      <progress aria-label="Passages traités" value={addressed} max={total}/>
      <span>{total === addressed ? "Prêt à vérifier" : "Revois chaque passage."}</span>
    </div>}
    <div className="fr-actions" aria-label="Étapes de révision">
      {all.map((s,i) => {
        if (s === "structure" && batch.finalReading && active === "structure") return null;
        const done = !!review?.stages?.[s];
        const checking = revising && s === active && step === active;
        const blocked = s === "language" && locked;
        const pending = loading === s;
        return <button key={s} type="button"
          title={blocked ? "Termine la révision du contenu pour réviser la langue." : undefined}
          className={(!blocked && (checking || !done || (s === active && step !== s))) ? "primary" : ""}
          disabled={disabled || !!loading || blocked || (checking && !batch.canVerify)}
          onClick={() => checking ? verify() : selectStep(s)}>
          <span aria-hidden="true">{pending ? <i className="fr-spin"/> : blocked ?
            <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="9" width="12" height="9" rx="2"/><path d="M6 9V6a4 4 0 1 1 8 0v3"/></svg>
            : done && !checking && (s !== active || complete) ? <Icon name="check" size={16}/> : i+1}</span>
          {pending ? "Analyse en cours…" : classroom && !done ? (review?.stages?.structure ? "Vérifier ma langue" : "Vérifier mon texte") : s==="structure" && !argument ? (checking?"Vérifier mon contenu":done?"Revoir mon contenu":"Analyser mon contenu") : checking ? verifyLabels[s] : done ? reopen[s] : actions[s]}
        </button>;
      })}
    </div>
  </>;
}

function Status({value, fallback = "improve"}: {value?: Progress; fallback?: Part["status"]}) {
  if (!value || value === "pending") return <Flag state={fallback}/>;
  return <span className={"fr-state "+value}>{value === "modified" ? "Modifié" : "Conservé"}</span>;
}

function Flag({state}: {state: Part["status"]}) {
  return <span className={"fr-flag " + state} role="img"
    aria-label={{ok:"Réussi", improve:"À améliorer", verify:"À vérifier dans tes sources", advice:"Conseil facultatif"}[state]}>
    {state === "ok" ? <Icon name="check" size={15}/> : state === "improve" ? "!" : state === "advice" ? "i" :
      <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="8" cy="8" r="5.5"/><path d="m12 12 5 5"/>
      </svg>}
  </span>;
}

export function RevisionPanel({guidance = defaults, genre="opinion", step, review, batch, loading, selectStep, selection, select, length, decide, edit}: Options & {
  selection: Selection; select: (s: Selection) => void; length: number;
}) {
  const argument=fullArgument(genre,guidance);
  const [grid, show] = useState(false);
  const stages = review?.stages;
  const list = stages?.structure?.sections;
  const scores = review?.scores ?? [];
  const points = scores.reduce((sum, v) => sum + Math.max(v,0),0);
  const max = scores.reduce((sum, v,i) => sum + (v < 0 ? 0 : scales[i][0]),0);
  const current = list?.[selection.section];
  const activePart = current?.parts[selection.part];
  const ready = !!stages?.[step];
  const partial = max > 0 && max < 100;
  const feedback = step === "structure" ? activePart?.hint : review?.marks[selection.part]?.hint;
  const title = grid ? "Ma grille" : ready ? step==="structure" && !argument ? "Mon contenu" : labels[step] : "Ma révision";
  const language = step === "language";
  const switchTo = (s: Step) => {show(false); selectStep(s);};
  const key = language ? "l-"+selection.part : "s-"+selection.section+"-"+selection.part;
  const finalReading = stages?.readings?.[step] === 2;
  const state = batch.statuses[key];
  // Les remarques maintenues à la fin de l’argumentation restent consultables.
  const partState = (i: number, j: number) =>
    stages?.language ? undefined : batch.statuses["s-"+i+"-"+j];
  const added = batch.decisions.added.includes(key);
  const mark = language ? review?.marks[selection.part] : undefined;
  const categories = [...errorNames] as string[];
  if (selected(guidance,"U") !== selected(guidance,"G"))
    categories[3]=selected(guidance,"G") ? targets.G : targets.U;
  const code = mark ? categories[mark.criterion === 4 ? 3 : mark.criterion === 2 ? 0 : mark.punctuation ? 2 : 1] : "";
  const pendingCount = Object.values(batch.statuses).filter(v=>v==="pending").length;
  const counts = languageCounts((review?.marks??[]).filter((_,i)=>batch.statuses["l-"+i]==="pending"));
  const showScore = guidance.grid && max>0 && (grid || guidance.showScore);
  const summary = finalReading ? "Dernière vérification · 2 sur 2" : batch.finished ? "Révision terminée" : step!==batch.active ? "Étape terminée" :
    !ready ? names[genre] : pendingCount ?
    pendingCount + (pendingCount===1?" passage à revoir":" passages à revoir") :
    batch.dirty ? "Modifications à vérifier" : "Étape terminée";
  const message = (
      <div className="fr-message" aria-live="polite">
        <strong>Socrato</strong>
        {feedback && !language && activePart && <span>{roles[activePart.role]}</span>}
        {mark && <span>{code}</span>}
        {!language && activePart?.status==="advice" && <small><Flag state="advice"/>Conseil facultatif · Tu peux poursuivre.</small>}
        {finalReading && (mark || (!language && activePart?.status==="improve")) &&
          <b>{language ? "Correction expliquée" : "Formulation possible"}</b>}
        <p>{state==="modified" ? "Passage modifié. Socrato le vérifiera avec tes autres changements." : feedback || stages?.[step]?.priority}</p>
        {!language && activePart?.source && <small><Flag state="verify"/>À vérifier dans tes sources</small>}
        {state && !finalReading && <div className="fr-decide">
          {state === "pending" && <button className="fr-edit" onClick={edit} disabled={!!loading}>
            <Icon name="pencil" size={16}/>Modifier dans mon texte
          </button>}
          {batch.dirty && (state === "pending" || added) &&
            <button disabled={!!loading} aria-pressed={added} onClick={() => decide(key,"added")}>
              {added ? "Annuler l’ajout déclaré" : "J’ai complété ce point ailleurs"}
            </button>}
          {state !== "modified" && <button className="fr-keep" disabled={!!loading} aria-pressed={state === "kept"} onClick={() => decide(key,"kept")}>
            {state === "kept" ? "Revoir ce point" : "Je conserve ma formulation"}
          </button>}
        </div>}
      </div>
  );
  const remaining = language ? review?.marks.length ?? 0 :
    list?.flatMap(s=>s.parts).filter(p=>p.status==="improve").length ?? 0;
  const closing = finalReading && <p className="fr-notice" role="status">
    {remaining > 0 ? (remaining === 1 ? "Un passage reste à travailler. " : remaining+" passages restent à travailler. ") : ""}
    {language || !guidance.language ? "Ta révision est terminée. Consulte ton bilan." :
      stages?.language ? "Tu peux relire les commentaires sur ton contenu." : "Passe maintenant à la révision de la langue."}
  </p>;
  const assessedLength = stages?.baseline ? words(stages.baseline) : length;
  const extra = <>
    {guidance.grid && stages?.language && max>0 && (isThird(genre) ? assessedLength<301 || assessedLength>400 : assessedLength < 401 || assessedLength > 450) &&
      <p className="fr-notice">{assessedLength > 550
        ? "Pour un texte de plus de 550 mots, ton enseignant pourra préciser la note de langue."
        : "La grille tient compte de la longueur de ton texte. Les notes de langue sont indicatives."}</p>}
    {argument && !language && <p className="fr-notice">{sourceNote}</p>}
  </>;
  return <section className="fr-panel">
    <div className="fr-head">
      <div className="fr-heading"><div>
        <h2>{title}</h2>
        <small>{loading ? "Socrato lit ta copie…" : !showScore ? summary :
          batch.dirty ? "Estimation avant tes modifications" : partial ? "Résultat partiel estimé" : "Résultat estimé"}</small>
      </div>{showScore && <strong>{points}<small> / {max}</small></strong>}</div>
      {(guidance.grid || (stages?.structure && stages.language)) &&
        <div className="fr-tabs">
          {steps.filter(s => guidance[s] && (stages?.[s] || s === step)).map(s =>
            <button key={s} disabled={!!loading} aria-pressed={!grid && step === s} onClick={() => {
              if (stages?.[s]) switchTo(s); else show(false);
            }}>{s === "structure" ? (argument?"Argumentation":"Contenu") : "Langue"}</button>)}
          {guidance.grid && <button aria-pressed={grid} onClick={() => show(!grid)}>Grille</button>}
        </div>}
    </div>
    {closing}
    {grid ? <>
      {stages?.readings?.structure === 2 && list?.some(s=>s.parts.some(p=>p.status==="improve")) &&
        <details className="fr-notice" open>
          <summary>{topic(genre,guidance)} · Passages à retravailler</summary>
          {list.map((s,i)=>s.parts.filter(p=>p.status==="improve").map(p=>
            <p key={i+"-"+p.role}><strong>{s.kind==="focus" ? "Contenu" : s.kind==="argument" ? "Argument "+i : s.kind==="intro" ? "Introduction" : "Conclusion"} · {roles[p.role]}</strong><br/>{p.hint}</p>))}
        </details>}
      {stages?.readings?.language === 2 && !!review?.marks.length &&
        <details className="fr-notice">
          <summary>Langue · Points à retravailler ({review.marks.length})</summary>
          {review.marks.map((m,i)=><p key={i}><strong>{m.quote}</strong><br/>{m.hint}</p>)}
        </details>}
      <p className="fr-notice">Estimation formative de Socrato. Les conseils facultatifs ne retirent aucun point.
        {review?.marks.some(m => m.criterion >= 3 && scores[m.criterion] === scales[m.criterion][0]) &&
          " La grille permet quelques erreurs sans perte de points. Corrige quand même chaque passage signalé."}
      </p>
      <Rubric genre={genre} subtitle="Estimation formative" review={review} embedded
        focus={i => {
          if (!review || scores[i] < 0) return;
          const s = i < 2 ? "structure" : "language";
          switchTo(s);
          const part = review.marks.findIndex(m => m.criterion === i);
          if (part >= 0) select({ section: 0, part });
        }} />
      {extra}
    </> : !ready ? <div className="fr-intro">
      <h3>Par où commencer ?</h3>
      {guidance.structure && <p><b>{topic(genre,guidance)}</b>{argument ? "Vérifie que ta position est claire et que tes arguments peuvent convaincre ton destinataire." :
        expectations[genre].filter((_,i)=>selected(guidance,i===0?"A":"C")).join(" ")}</p>}
      {guidance.language && <p><b>Langue</b>{languageLabels(guidance).join(" · ")}{guidance.structure && <><br/>Termine la révision du contenu pour débloquer cette étape.</>}</p>}
      <p>À chaque étape, tu as droit à une analyse et à une seule vérification. Regroupe tes modifications avant de les envoyer.</p>
      {extra}
    </div> : <>
      {language && pendingCount>0 && <div className="fr-counts">
        {counts.map((n,i)=>n>0 && <span key={i}>{categories[i]} · {n}</span>)}
      </div>}
      {!language && list && <div className="fr-list">{list.map((section, i) => {
        const open = selection.section === i;
        const status = section.parts.some(p=>p.status==="improve") ? "improve" : section.parts.some(p=>p.source) ? "verify" : section.parts.some(p=>p.status==="advice") ? "advice" : "ok";
        const changes = section.parts.map((_,j)=>partState(i,j)).filter(Boolean);
        const progress = changes.includes("pending") ? "pending" : changes.includes("modified") ? "modified" : changes[0];
        const label = section.kind==="focus" ? "Contenu" : section.kind === "intro" ? "Introduction" : section.kind === "conclusion" ? "Conclusion" : "Argument " + i;
        return <div key={i} className={"fr-section" + (open ? " open" : "")}>
          <button className="fr-section-title" aria-expanded={open}
            onClick={() => {
              const problem = section.parts.findIndex((_,j)=>partState(i,j)==="pending");
              select({section:open ? -1 : i, part:open ? -1 : Math.max(0,problem)});
            }}>
            <Status value={progress} fallback={status}/>{label}<Icon name="up" size={16}/>
          </button>
          {open && <div className="fr-parts">
            {section.parts.map((item,j) => <button key={item.role} className={"fw-tone-"+tone(section,item)}
              aria-pressed={selection.part === j} onClick={() => select({section:i,part:j})}>
              <i/>{roles[item.role]}<Status value={partState(i,j)} fallback={item.status}/>
            </button>)}
          </div>}
        </div>;
      })}</div>}
      {language && review && <div className="fr-list">
        {!review.marks.length && <p className="fr-clear"><Flag state="ok"/>Aucune erreur repérée pour les aspects choisis.</p>}
        {review.marks.map((m,i) => <Fragment key={i}><button className={"fr-error fc"+m.criterion}
          aria-pressed={selection.part === i} onClick={() => select({ section: 0, part: i })}>
          <b>{m.punctuation ? "Ponc." : criteria[m.criterion][2]}</b> <span>{m.quote}</span><Status value={batch.statuses["l-"+i]}/>
        </button>{selection.part === i && message}</Fragment>)}
      </div>}
      {((!language && activePart) || (language && !review?.marks.length &&
        stages?.language?.priority !== "Aucune erreur repérée pour les aspects choisis.")) && message}
      {extra}
    </>}
  </section>;
}
