import Link from "next/link";
import type { ReactNode } from "react";
import { reportDate } from "@/lib/student-dashboard/selection";
import { conciseStrengths, conciseStrategy, operationTip } from "@/lib/student-dashboard/concise-summary";
import type { StudentActivity } from "@/lib/student-dashboard/types";
import type { SectionAReport } from "@/lib/student-dashboard/section-a-report";
import "./section-a-report.css";

const icons = {
  check: <><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></>,
  target: <><path d="M20.8 11A9 9 0 1 1 13 3M16 12a4 4 0 1 1-4-4M12 12l6-6m-2 2V5l4-4v3h3l-4 4Z"/></>,
};

export function SymbolIcon({ name }: { name: keyof typeof icons }) {
  return <span className="history-emblem" aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>
  </span>;
}

type Advice = Pick<SectionAReport["operations"][number], "id" | "label" | "sample">;

function AnnotatedLine({ text }: { text: string }) {
  return <span>{text.split(/\[([^\]]+)\]/g).map((part, index) => index % 2
    ? <mark key={index} title="Marqueur de relation">{part}</mark> : part)}</span>;
}

export function GuidanceContent({ id, sample }: {
  id: string;
  sample?: Partial<NonNullable<Advice["sample"]>>;
}) {
  const card = sample?.card;
  // Les premiers bilans locaux n’avaient que les trois temps du changement.
  const labels = card?.labels ?? (id === "changes_and_continuities"
    ? ["Avant", sample?.change?.marker ?? "Élément déclencheur", sample?.change?.afterLabel ?? "Après"] : undefined);
  const lines = card?.lines ?? sample?.change?.steps;
  return <div className="history-advice" data-operation={id}>
      {labels && <div className="guide-key">
        {labels.map((label, index) => <span key={label} className={"guide-part part-" + index}>
          <b>{index + 1}</b>{label}
          {index < labels.length - 1 && <span aria-hidden="true" className="guide-separator">
            {card?.separators?.[index] ?? "→"}
          </span>}
        </span>)}
      </div>}
      <p>{card?.tip ?? operationTip(id)}</p>
      {sample && <div className="history-example">
        <b>{sample.number ? <>Exemple · Question {sample.number}</> : "Réponse modèle"}{card?.excerpt && " · Extrait"}</b>
        {lines && labels ? <ol className="guide-text">{lines.map((text, index) =>
          <li className={"guide-part part-" + index} key={index}>
            <b aria-hidden="true">{index + 1}</b><span className="sr-only">{labels[index]}. </span>
            <AnnotatedLine text={text}/>
          </li>)}</ol> : <p>{sample.text}</p>}
      </div>}
    </div>;
}

type Props = {
  activity: StudentActivity;
  reveal: boolean;
  revisionHref: string | null;
  strategy?: string;
  consolidationHref: string | null;
  progress: ReactNode;
};

export function StudentReport({ activity, reveal, revisionHref, strategy, consolidationHref, progress }: Props) {
  const report = activity.activityType === "development" ? undefined : activity.summary.sectionA;
  const strengths = report?.strengths.length ? report.strengths.slice(0, 3) : conciseStrengths(activity.summary.strengths);
  const focus = activity.revisionTitles !== undefined ? [] : report ? [...new Set(report.priorities.map(item => item.focus))].slice(0, 2)
    : strategy ? [conciseStrategy(strategy)] : [];
  const titles = [...new Set(activity.revisionTitles ?? [])].slice(0,3);
  const saved = activity.revisionSave;
  return <section id="bilan" className={reveal ? "history-report reveal-report" : "history-report"} aria-labelledby="summary-title">
    <h2 id="summary-title">Mon bilan</h2>
    <div className="history-grid history-feedback">
        <article className="history-card history-success">
          <h3><SymbolIcon name="check"/>Ce que tu as compris</h3>
          {strengths.length ? <ul>{strengths.map(text => <li key={text}>{text}</li>)}</ul>
            : <p>Je n’ai pas assez d’indices pour préciser tes réussites.</p>}
        </article>
        <article className="history-card history-focus">
          <h3><SymbolIcon name="target"/>Les connaissances à revoir</h3>
          {titles.length ? <>
            <ul className="history-precisions">{titles.map(title => {
              const detail = saved?.finished ? undefined : report?.revisionFocus?.[title];
              return <li key={title}>{title}{detail && <span className="history-detail">{detail}</span>}</li>;
            })}</ul>
            {saved?.finished ? <p className="revision-finished">
              <span aria-hidden="true">✓</span> Révision terminée le {reportDate(new Date(saved.updated).toISOString())}
            </p> : revisionHref && <>
              <p>{saved ? "Reprends ta révision là où tu l’as laissée." : <>Je t’ai préparé une courte révision d’environ <strong className="revision-duration">5 minutes</strong> pour consolider ces connaissances.</>}</p>
              {revisionHref.startsWith("#") ? <a className="history-action" href={revisionHref}>
                {saved ? "Poursuivre ma révision" : "Commencer ma révision"} <span aria-hidden="true">→</span>
              </a> : <Link className="history-action" href={revisionHref} prefetch={false}>
                {saved ? "Poursuivre ma révision" : "Commencer ma révision"} <span aria-hidden="true">→</span>
              </Link>}
            </>}
          </> : focus.length ? <>
            <ul>{focus.map(text => <li key={text}>{text}</li>)}</ul>
            {consolidationHref && <Link className="consolidation-action" href={consolidationHref}>Commencer l’activité de consolidation →</Link>}
          </> : <p>Aucun point précis à revoir pour cette activité.</p>}
          {activity.revisionTitles === undefined && progress}
        </article>
    </div>
    {!!report?.unavailable && <p className="history-missing">Le détail de {report.unavailable} question{report.unavailable > 1 ? "s" : ""} n’a pas été enregistré.</p>}
  </section>;
}
