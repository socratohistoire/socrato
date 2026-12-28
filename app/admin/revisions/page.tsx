import { GuidanceContent } from "@/app/eleve/tableau-de-bord/section-a-report";
import { guidanceCard } from "@/lib/student-dashboard/guidance-bank";
import { INTELLECTUAL_OPERATIONS } from "@/lib/pedagogical-reference/intellectual-operations";
import { PEDAGOGICAL_QUESTION_CATALOG } from "@/lib/pedagogical-reference/question-catalog";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION } from "@/lib/teacher-activity-creator/intellectual-operation-learning";
import { SECTION_B_ACTIVITIES } from "@/lib/section-b-activities";
import { questionTarget } from "@/lib/history-revisions/content/targets";
import Image from "next/image";
import Link from "next/link";
import { Fragment } from "react";
import { revisionBank } from "@/lib/history-revisions/bank";
import { ThemeToggle } from "../../eleve/tableau-de-bord/theme-toggle";
import home from "../admin-home.module.css";
import s from "./bank.module.css";

import { Browser } from "./browser";
import { SECONDARY_FOUR_PERIODS } from "@/lib/pedagogical-reference/secondary-four";

export default async function Bank({searchParams}:{searchParams:Promise<{fiche?:string}>}) {
  const {fiche} = await searchParams;
  const chosen = revisionBank.find(r=>r.code===fiche);
  const linked = chosen ? [
    ...[...PEDAGOGICAL_QUESTION_CATALOG, CAUSES_CONSEQUENCES_LEARNING_QUESTION]
      .map(q => ({id: q.id, section: q.format === "development-150" ? "C" : "A", prompt: q.prompt, operation: q.operationId})),
    ...SECTION_B_ACTIVITIES.map(q => ({id: "section-b:" + q.id, section: "B", prompt: q.title, operation: "characterize_period"})),
  ].filter(q => chosen.questionIds.includes(q.id)) : [];
  const periods = SECONDARY_FOUR_PERIODS.map(p=>({
    id:p.id, title:p.officialPeriodLabel.replace("-", "–"), subtitle:p.officialSocialReality,
    headings:p.knowledgeHeadings.map(h=>({
      name:h.officialLabel,
      rows:revisionBank.filter(r=>r.headingId===h.id).sort((a,b)=>a.code.localeCompare(b.code))
        .map(({id,code,officialLabel,title,page,programUrl,takeaway})=>({id,code,officialLabel,title,page,programUrl,takeaway}))
    }))
  }));
  return <main className={home.home}>
    <header className={home.header}>
      <div className={home.row}>
        <Link href="/admin" className={home.brand} aria-label="Administration Socrato">
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={34} height={49} unoptimized priority/>
          <span className="socrato-wordmark">SOCRATO</span>
        </Link>
        <ThemeToggle/>
        <Link href="/admin" className={home.teacher}>← Administration</Link>
      </div>
    </header>
    <div className={home.content}>
      <h1>Banque de révisions</h1>
      {chosen ? <Link href="/admin/revisions" className={s.back}>← Toutes les précisions</Link> : <>
        <p className={s.intro}>Histoire du Québec et du Canada · 4ᵉ secondaire · {periods.flatMap(p=>p.headings).length} notions · {revisionBank.length} précisions</p>
        <Link className={s.back} href="/admin/revisions/apercu-bilan#bilan">Essayer le bilan élève · Westminster et conscription de 1917 →</Link>
        <div><Link className={s.back} href="/teacher/activities/intellectual-operations">Préparer un guidage sur une opération intellectuelle →</Link></div>
        <Browser periods={periods}/>
        <p className={s.intro}>Les pages renvoient au programme du Ministère. Les exercices et les corrigés sont rédigés par Socrato.</p>
      </>}
      {chosen && [chosen].map(r => <article className={s.entry} key={r.id}>
        <div className={s.row}>
          <div>
            <p className={s.period}>{r.period} <span>·</span> {r.notion}</p>
            <h2>{r.officialLabel}{r.officialLabel!==r.title && " · "+r.title}</h2>
            <a href={r.programUrl} target="_blank" rel="noreferrer">Programme · p. {r.page} ↗</a>
            <p>Texte à trous · {r.answers.length} mots à placer · {r.questions.length} questions · {r.retryQuestions.length} nouvelles questions de reprise</p>
          </div>
          <Link className={s.start} href={`/admin/revisions/${r.id}`}>
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
            Essayer en mode élève
          </Link>
        </div>
        <details>
          <summary>Questions associées à cette précision ({linked.length})</summary>
          {linked.length === 0 && <p>Aucune question associée pour le moment.</p>}
          <ol>{linked.map(q => {
            const card = guidanceCard(q.operation, q.id);
            const operation = INTELLECTUAL_OPERATIONS.find(op => op.id === q.operation)?.officialLabel ?? "Caractériser une période";
            return <li key={q.id}>
            <strong>Section {q.section} · {questionTarget(q.id)?.primary === r.code ? "Précision principale" : "Élément de réponse"}</strong>
            <p>{q.prompt}</p>
            {card && <details className={s.guidance}>
              <summary>Carte de guidage · {operation}</summary>
              <GuidanceContent id={q.operation} sample={{ card }}/>
            </details>}
          </li>})}</ol>
        </details>
        <details open>
          <summary>Voir le contenu et le corrigé</summary>
          <h3>Texte à trous</h3>
          <p>{r.fragments.map((part,i) => <Fragment key={i}>{part}{r.answers[i] && <mark>{r.answers[i]}</mark>}</Fragment>)}</p>
          <h3>Indices par case</h3><ol>{r.hints.map((hint,i)=><li key={i}>{hint}</li>)}</ol>
          <h3>Banque de mots</h3>
          <p>{r.words.join(" · ")}</p>
          {r.photo && <p>Document · {r.photo.caption} <a href={r.photo.href} target="_blank" rel="noreferrer">{r.photo.credit} ↗</a></p>}
          {[r.questions, r.retryQuestions].map((set, n) => <div key={n}>
          <h3>{n === 0 ? "Première série" : "Reprise ciblée"}</h3>
          {set.map((q,i) => <section key={q.prompt}>
            <h3>{i+1}. {q.prompt}</h3>
            <ol>{q.choices.map((choice,j) => <li key={choice}>{j===q.answer ? <mark>{choice} ✓</mark> : choice}</li>)}</ol>
            <p>{q.explanation}</p>
          </section>)}</div>)}
          <a href={r.source.href} target="_blank" rel="noreferrer">{r.source.label} ↗</a>
        </details>
      </article>)}
      <Link className={s.back} href="/admin/diagnostics">← Validation des diagnostics</Link>
    </div>
  </main>;
}
