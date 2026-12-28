import { HistorySidebar } from "@/app/teacher/history-sidebar";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ThemeToggle } from "@/app/eleve/tableau-de-bord/theme-toggle";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { evidenceLabels, studentActivityLists, studentObservations, type PortraitActivity } from "@/lib/teacher-group-detail/student-portrait";
import { getStoredTeacherStudentDetail, listStudentPortraitActivities } from "@/lib/server/teacher-groups";
import { INTELLECTUAL_OPERATIONS } from "@/lib/pedagogical-reference/intellectual-operations";
import "../../../../teacher-dashboard.css";
import "../../../../activities/[activityId]/groups/[groupId]/teacher-group-detail.css";
import "./stored-student-detail.css";

export const dynamic = "force-dynamic";
const SAFE_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const RESULT_LABELS = {
  mastered: "Réussie", consolidate: "À consolider", needs_work: "À vérifier", covered: "Non évaluée",
};

function TeacherStrategyEntry({ entry }: { entry: string }) {
  const [title, ...parts] = entry.split("\n");
  const questionIndex = parts.indexOf("Question");
  const verificationIndex = parts.indexOf("À vérifier");
  const progressIndex = parts.indexOf("Comment progresser");
  if (verificationIndex < 0 || progressIndex <= verificationIndex) {
    const difficulty = parts.indexOf("Difficulté observée");
    return <>{difficulty >= 0 && parts[difficulty + 1] ? parts[difficulty + 1] : entry}</>;
  }
  const context = parts.slice(questionIndex >= 0 ? questionIndex + 1 : 0, verificationIndex).join(" ").replace(/[.:]+$/u, "");
  return <div className="stored-strategy-entry">
    <strong>{title}</strong>
    <div><b>{context || "Dans cette question"}</b><p>{parts.slice(verificationIndex + 1, progressIndex).join(" ")}</p></div>
    <div><b>Pour progresser</b><p>{parts.slice(progressIndex + 1).join(" ")}</p></div>
  </div>;
}

type ActivityLinks = {
  items: PortraitActivity[];
  selectedId?: string;
  href: (id: string) => string;
};

function ActivityCard({ items, selectedId, href, individual }: ActivityLinks & { individual?: boolean }) {
  return <section className="portrait-card" data-audience={individual ? "individual" : "group"}>
    <h2>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {individual ? <><circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></> :
          <><circle cx="9" cy="8" r="3.5"/><path d="M2 21a7 7 0 0 1 14 0m-1-16a3.5 3.5 0 0 1 0 7m2 2a6 6 0 0 1 5 7"/></>}
      </svg>
      {individual ? "Assignations individuelles" : "Activités de groupe"} <span>{items.length}</span>
    </h2>
    {items.length ? items.map(item => <Link key={item.id} href={href(item.id)} scroll={false} prefetch={false}
      aria-current={item.id === selectedId ? "true" : undefined}>
      <strong>{item.title}</strong><b>{item.percent} %</b>
      <span className="portrait-track" aria-hidden="true"><span style={{width: `${item.percent}%`}} /></span>
      <small>{item.date ? `Assignée le ${item.date}` : "En cours"}</small>
      <span className="portrait-open">{item.id === selectedId ? "✓ Bilan affiché" : "Voir le bilan →"}</span>
    </Link>) : <p>{individual ? "Aucune assignation individuelle en cours." : "Aucune activité de groupe en cours."}</p>}
  </section>;
}

function ActivityArchive({ items, selectedId, href, waiting }: ActivityLinks & { waiting?: boolean }) {
  return <details className="portrait-history" open={items.some(item => item.id === selectedId)}>
    <summary>{waiting ? "À commencer" : "Activités terminées"} <span>({items.length})</span></summary>
    {items.length ? items.map(item => <Link key={item.id} href={href(item.id)} prefetch={false}
      aria-current={item.id === selectedId ? "true" : undefined}>
      <strong>{item.title}</strong><span>{item.personal ? "Individuelle" : "Groupe"}</span>
      <span>{waiting ? "Assignée" : "Terminée"} le {item.date}</span>
      <b>{item.id === selectedId ? "✓ Bilan affiché" : "Voir le bilan →"}</b>
    </Link>) : <p>Aucune activité terminée pour le moment.</p>}
  </details>;
}

export default async function StoredTeacherStudentPage({ params, searchParams }: {
  params: Promise<{ groupId: string; studentId: string }>;
  searchParams: Promise<{ activity?: string | string[]; from?: string; origin?: string }>;
}) {
  const { groupId, studentId } = await params;
  if (!SAFE_ID.test(groupId) || !SAFE_ID.test(studentId) || groupId.length > 80 || studentId.length > 80) notFound();
  const teacher = await requireTeacherActor();
  const { activity, from, origin } = await searchParams;
  if (activity !== undefined && (typeof activity !== "string" || !SAFE_ID.test(activity) || activity.length > 160)) notFound();
  const activities = await listStudentPortraitActivities(teacher, groupId, studentId);
  const { selected, group, individual, waiting, history } = studentActivityLists(activities, activity);
  if (activity && !selected) notFound();
  const student = selected
    ? await getStoredTeacherStudentDetail(teacher, groupId, studentId, selected.id)
    : await getStoredTeacherStudentDetail(teacher, groupId, studentId);
  if (!student) notFound();

  const path = `/teacher/groups/${encodeURIComponent(groupId)}`;
  const returnId = from === "group" && activity ? activity : origin;
  const source = activities.find(item => item.id === returnId && !item.personal && item.publication === "published");
  const groupHref = source ? `${path}?activity=${encodeURIComponent(source.id)}` : path;
  const links = {
    selectedId: selected?.id,
    href: (id: string) => `${path}/students/${encodeURIComponent(studentId)}?activity=${encodeURIComponent(id)}`
      + (source ? `&origin=${encodeURIComponent(source.id)}` : ""),
  };
  const revisionParams = new URLSearchParams({ consolidationStudent: studentId, consolidationGroup: groupId });
  const guidanceParams = new URLSearchParams({ student: studentId, group: groupId });
  const observations = studentObservations(student.operations, student.activityState);
  const strengths = [...new Set(observations.mastered.length ? observations.mastered.map(item => item.label) : student.strengths.map(entry => entry.split("\n")[0]))];
  const target = student.consolidationTargets[0];
  const completed = student.activityState === "completed";
  const status = completed ? "Terminée" : selected?.publication === "suspended" ? "Suspendue"
    : selected?.publication === "archived" ? "Archivée" : student.activityState === "in_progress" ? "En cours" : "À commencer";

  return <main className="teacher-dashboard teacher-group-detail-page stored-student-detail-page">
    <HistorySidebar section="groups" name={teacher.displayName} detail={teacher.email} admin={teacher.role === "admin"}
      groups={student.groups.map(item => ({ ...item, detailsHref: `/teacher/groups/${encodeURIComponent(item.id)}` }))} />
    <section className="teacher-content group-detail-content" aria-labelledby="stored-student-title">
      <header className="group-detail-topbar">
        <div className="portrait-identity">
          <Link href={groupHref}>← Retour à {student.groupName}</Link>
          <h1 id="stored-student-title">{student.displayLabel}</h1>
        </div>
        <nav aria-label="Assignations individuelles">
          <Link href={`/teacher/activities/new?${revisionParams}`} prefetch={false}>Assigner une activité</Link>
          <Link href={`/teacher/activities/intellectual-operations?${guidanceParams}`} prefetch={false}>Assigner un guidage</Link>
        </nav>
        <ThemeToggle />
      </header>
      <div className="portrait-body">
        <div className="portrait-activities" role="group" aria-label="Activités en cours">
          <ActivityCard items={group} {...links} />
          <ActivityCard items={individual} {...links} individual />
        </div>
        <section key={selected?.id} className="portrait-report" aria-label="Bilan et recommandations de Socrato" aria-live="polite">
          <header>
            <Image src="/logos/socrato-logo-v2.png" width={54} height={54} alt="" unoptimized />
            <div>
              <h2>{selected ? `Bilan de Socrato · ${selected.title}` : "Bilan de Socrato"}</h2>
              <p>{selected ? observations.summary : "Aucune activité assignée à cet élève pour le moment."}</p>
            </div>
            {selected && <span>{status} · {student.progressPercentage} %</span>}
          </header>
          {selected && (strengths.length > 0 || observations.focus || target || completed) &&
            <div className="portrait-evidence">
              <article>
                <h3><span aria-hidden="true">✓</span> Points forts</h3>
                {strengths.length ? strengths.map(title => <div key={title}><strong>{title}</strong></div>)
                  : <p>{completed ? "Aucun point fort confirmé pour cette activité." : "Aucune maîtrise autonome observée pour le moment."}</p>}
                {student.strengths.length > 0 && <details>
                  <summary>Exemples de réussites</summary>
                  {student.strengths.map(entry => <p key={entry}>{entry.split("\n").slice(1).join(" ") || entry}</p>)}
                </details>}
              </article>
              <article>
                <h3><span aria-hidden="true">◎</span> Éléments à consolider</h3>
                {observations.focus && <strong>{observations.focus.label}</strong>}
                {observations.suggestion && <p>{observations.suggestion}</p>}
                {target && <details open={!observations.focus}><summary>Difficulté observée</summary><TeacherStrategyEntry entry={target} /></details>}
                {!target && !observations.focus && <p>Aucune difficulté prioritaire relevée à ce stade.</p>}
              </article>
            </div>}
        </section>
        {selected && (student.operations.length > 0 || completed) && <section className="portrait-operations" key={`operations-${selected.id}`} aria-labelledby="stored-operations-title">
          <h2 id="stored-operations-title">Opérations intellectuelles</h2>
          <p className="portrait-note">{student.operations.length
            ? "Observations pour cette activité. Une difficulté peut aussi venir de la consigne ou des connaissances."
            : "Aucune opération intellectuelle évaluée dans ce bilan."}</p>
          {student.operations.map(result => {
            const examples = student.operationExamples[result.id] ?? [];
            const difficulties = examples.filter(e => e.evidence === "partial" || e.evidence === "missing").length;
            const evaluated = examples.filter(e => e.evidence !== "unassessed" && e.evidence !== "legacy").length;
            const canGuide = (result.status === "needs_work" || result.status === "consolidate")
              && INTELLECTUAL_OPERATIONS.some(op => op.id === result.id);
            const label = <>
              <span>{result.label}</span>
              <strong>{RESULT_LABELS[result.status]}{difficulties > 0 && ` · ${difficulties}/${evaluated} question${evaluated > 1 ? "s" : ""}`}</strong>
            </>;
            if (!examples.length && !canGuide) return <div className="portrait-operation" data-status={result.status} key={result.id}>{label}</div>;
            return <details key={result.id} data-status={result.status} open={observations.focus?.id === result.id}>
              <summary>{label}</summary>
              {examples.map(example => <div className="portrait-example" key={example.number}>
                <b data-evidence={example.evidence}>Question {example.number} · {evidenceLabels[example.evidence]}</b>
                <p>{example.prompt}</p>
                <small>{example.attempts} essai{example.attempts > 1 ? "s" : ""} · {example.hints} indice{example.hints > 1 ? "s" : ""} demandé{example.hints > 1 ? "s" : ""}</small>
              </div>)}
              {canGuide && <Link className="portrait-guide" href={`/teacher/activities/intellectual-operations?${guidanceParams}&operation=${encodeURIComponent(result.id)}`}
                prefetch={false} aria-label={`Préparer un guidage pour ${student.displayLabel} · ${result.label}`}>Préparer un guidage →</Link>}
            </details>;
          })}
        </section>}
        {waiting.length > 0 && <ActivityArchive items={waiting} {...links} waiting />}
        <ActivityArchive items={history} {...links} />
      </div>
    </section>
  </main>;
}
