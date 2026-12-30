"use client";

import { sectionCSchema, type SectionCMethod as PlanMethod } from "@/lib/student-learning-session/section-c-writing-plan";
import { SHOW_ADVANCED_CREATOR } from "@/lib/teacher-activity-creator/visibility";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SECONDARY_FOUR_PERIODS } from "@/lib/pedagogical-reference/secondary-four";
import type { IndividualQuestion, PracticeSection } from "@/lib/teacher-activity-creator/individual";
import { drawQuestions, filterIndividualQuestions, groupByNotion, moveQuestion } from "@/lib/teacher-activity-creator/question-search";
import { AssignmentRecipients, type Recipient } from "./assignment-recipients";
import { assignGroupActivity, assignIndividualActivity, chooseSectionCMethod } from "./actions";
import { HistoricalPeriodPicker } from "@/app/teacher/historical-period-picker";
import "./individual-creator.css";

import { estimatedMinutes, questionMinutes } from "@/lib/teacher-activity-creator/estimated-duration";
import { CreationSteps, Duration, EntryChoices, PracticeChoices, NotionChoices, QuestionOrder, SectionCounts, sections, type Path } from "./picker-controls";

function QuestionIcon({ icon }: { icon: NonNullable<IndividualQuestion["icon"]> }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
    {icon === "choice" && <>
      <circle cx="5" cy="5" r="2.2"/><circle cx="5" cy="12" r="2.2" fill="currentColor"/>
      <circle cx="5" cy="19" r="2.2"/><path d="M11 5h10M11 12h10M11 19h10"/>
    </>}
    {icon === "interactive" && <path d="M9 9l12 4-5 2 4.5 4.5-2 2L14 17l-2 5z M8 2v3M2 8h3M3 3l2 2M14 3l-2 2M3 14l2-2"/>}
    {icon === "operation" && <>
      <path d="M10 21H4V3h11l4 4v3M14 3v5h5M8 8h2M8 12h2"/>
      <circle cx="15.5" cy="15.5" r="4"/><path d="m18.5 18.5 3.5 3.5"/>
    </>}
  </svg>;
}

function countLabel(n: number) {
  return n + (n > 1 ? " questions" : " question");
}

function PlanExample({ method }: { method: PlanMethod }) {
  const example = sectionCSchema("question:acte-de-l-amerique-du-nord-britannique:causes-politiques-economiques-development");
  return <span className="ind-plan-example" aria-hidden="true">
    {example.elements.map((element, i) => (
      <span key={element} className="ind-plan-column">
        {method === "schema" ? <>
          <span className="ind-plan-cell" data-schema-part="indication">{element}</span>
          <span className="ind-plan-cell" data-schema-part="appui">{example.explanations[i]}</span>
        </> : <>
          <span className="ind-plan-heading">{element}</span>
          {["A — Affirmation", "R — Raison", "P — Preuve"].map(label =>
            <span className="ind-plan-cell" key={label}>{label}</span>
          )}
        </>}
      </span>
    ))}
  </span>;
}

type PickerProps = {
  planChoice?: PlanMethod;
  questions: IndividualQuestion[];
  initialId?: string;
  seed?: { sourceId: string; title: string; ids: string[]; assign: boolean };
} & ({
  classroomMode: true;
  target?: never;
  groupName?: never;
  groups?: never;
  initialGroups?: never;
  editing?: never;
} | {
  classroomMode?: false;
  target: { studentId: string; groupId: string; displayLabel: string };
  groupName: string;
  groups?: never;
  initialGroups?: never;
  editing?: never;
} | {
  classroomMode?: false;
  target?: never;
  groupName?: never;
  groups: { id: string; name: string; studentCount: number }[];
  initialGroups: string[];
  editing?: { id: string; title: string; ids: string[]; method: PlanMethod };
});

export function ActivityPicker({ planChoice, classroomMode, target, groupName, groups, initialGroups, questions, initialId, editing, seed }: PickerProps) {
  const router = useRouter();
  const initial = questions.find(q => q.id === initialId);
  const [light, setLight] = useState(!classroomMode && !target && !editing && !seed);
  const [path, setPath] = useState<Path>({ by: "section", section: initial?.section, period: initial?.periodId });
  const [operation, setOperation] = useState("");
  const [scope, setScope] = useState<PracticeSection | "">("");
  const [review, setReview] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const [query, setQuery] = useState("");
  const [drawCount, setDrawCount] = useState(1);
  const [lastDraw, setLastDraw] = useState<IndividualQuestion[]>([]);
  const searchInput = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<IndividualQuestion[]>(() => (editing ?? seed)
    ? (editing ?? seed)!.ids.flatMap(id => questions.find(q => q.id === id) ?? []) : initial ? [initial] : []);
  const [groupIds, setGroupIds] = useState<string[]>(() => groups?.filter(g => initialGroups?.includes(g.id)).map(g => g.id) ?? []);
  const [student, setStudent] = useState<Recipient | null>(null);
  const recipient = target ?? student;
  const [title, setTitle] = useState(editing?.title ?? seed?.title ?? "");
  const groupUrl = initialGroups?.length === 1 && !editing ? "/teacher/groups/" + initialGroups[0] : null;
  const [preview, setPreview] = useState<number | IndividualQuestion | null>(null);
  const previewFrame = useRef<HTMLIFrameElement>(null);
  const [previewReady, setPreviewReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const hasC = selected.some(q => q.section === "C");
  const fixedPlan = editing && questions.some(q => q.section === "C" && editing.ids.includes(q.id)) ? editing.method : undefined;
  const [chosenPlan, setMethod] = useState<PlanMethod>();
  const method = fixedPlan ?? planChoice ?? chosenPlan;
  const needsChoice = hasC && !method;
  const wizard = useRef<HTMLDialogElement>(null);
  const [savingChoice, setSavingChoice] = useState(false);
  const [choiceError, setChoiceError] = useState(false);
  const previewPlan: Record<string,string> = method === "schema" ? { sectionCMethod: "schema" } : {};
  const canConfirm = !classroomMode && !needsChoice && !!selected.length && (!!target || !!groupIds.length) && !busy
    && (!student || (!editing && groupIds.length === 1 && student.groupId === groupIds[0]));
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (seed?.assign && !dialog.current?.open) dialog.current?.showModal();
  }, [seed?.assign]);
  const scrollArea = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const studentUrl = target ? `/teacher/groups/${target.groupId}/students/${target.studentId}` : null;
  const { period } = path;
  const byNotion = path.by === "notion";
  const section = byNotion ? undefined : path.section;
  const notionId = byNotion ? path.notionId : undefined;
  const periodLabel = SECONDARY_FOUR_PERIODS.find(p => p.id === period)?.officialPeriodLabel.replace("-", "–");
  const step = byNotion ? (notionId ? 3 : period ? 2 : 1) : (period ? 3 : section ? 2 : 1);
  const available = section ? questions.filter(q => q.section === section) : questions;
  const inPeriod = available.filter(q => q.periodId === period);
  const pool = notionId ? inPeriod.filter(q => q.notionId === notionId) : inPeriod;
  const operations = [...new Set(pool.flatMap(q => q.operation ? [q.operation] : []))].sort((a,b) => a.localeCompare(b, "fr"));
  const scoped = scope ? pool.filter(q => q.section === scope) : pool;
  const visible = filterIndividualQuestions(operation ? scoped.filter(q => q.operation === operation) : scoped, query);
  const questionGroups = byNotion
    ? sections.map(([key]) => visible.filter(q => q.section === key)).filter(items => items.length)
    : groupByNotion(visible);
  const finalStep = classroomMode ? "Présentation" : editing ? "Modifications" : "Assignation";
  const continueLabel = editing ? "Vérifier les modifications" : target ? "Vérifier l’activité →" : "Choisir les destinataires →";
  const remaining = visible.filter(q => !selected.includes(q));
  const count = Math.min(drawCount, remaining.length);
  const single = typeof preview === "number" ? null : preview;
  const previewIndex = typeof preview === "number" ? preview : 0;
  const current = preview === null ? null : single ?? selected[previewIndex];
  const minutes = estimatedMinutes(selected);
  const needsWizard = !method && (hasC || section === "C" || scope === "C" || current?.section === "C");
  useEffect(() => {
    const modal = wizard.current;
    if (needsWizard && !modal?.open) modal?.showModal();
    if (!needsWizard && modal?.open) modal.close();
  }, [needsWizard]);

  async function choosePlan(value: PlanMethod) {
    if (savingChoice) return;
    setSavingChoice(true);
    setChoiceError(false);
    try {
      setMethod(await chooseSectionCMethod(value));
      router.refresh();
    } catch { setChoiceError(true); }
    finally { setSavingChoice(false); }
  }

  function leaveWizard() {
    if (savingChoice) return;
    dialog.current?.close();
    setPreview(null);
    setChoiceError(false);
    if (seed || initial?.section === "C") {
      router.replace("/teacher/activities/new" + (classroomMode ? "?mode=classroom" : ""));
      return;
    }
    setSelected(items => items.filter(q => q.section !== "C"));
    navigate({ by: "section" });
  }

  // La séance peut aussi avancer depuis le bouton « Question suivante » de l’élève.
  useEffect(() => {
    function syncPreview(event: MessageEvent) {
      if (event.origin !== window.location.origin || !previewFrame.current || event.source !== previewFrame.current.contentWindow) return;
      const message = event.data;
      if (message?.type !== "socrato:preview-position" || !Number.isInteger(message.index) || !selected[message.index]) return;
      setPreview(message.index);
      setPreviewReady(!message.busy);
    }
    window.addEventListener("message", syncPreview);
    return () => window.removeEventListener("message", syncPreview);
  }, [selected]);

  function stepPreview(direction: -1 | 1) {
    if (!previewReady || !selected[previewIndex + direction]) return;
    previewFrame.current?.contentWindow?.postMessage({ type: "socrato:preview-step", direction }, window.location.origin);
  }

  function draw() {
    const drawn = drawQuestions(remaining, count);
    if (!drawn.length) return;
    setSelected([...selected, ...drawn]);
    setLastDraw(drawn);
  }
  function undoDraw() {
    setSelected(selected.filter(q => !lastDraw.includes(q)));
    setLastDraw([]);
  }
  function search(value: string) {
    setLastDraw([]);
    setQuery(value);
    // Lorsqu’on cherche en bas d’une longue liste, montrer le premier résultat.
    if (heading.current && heading.current.getBoundingClientRect().top < 0) {
      heading.current.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }
  function navigate(next: Path) {
    setLastDraw([]);
    setDrawCount(1);
    setQuery("");
    setOperation("");
    setScope("");
    setPath(next);
    scrollArea.current?.scrollTo(0, 0);
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }
  function changeScope(next: PracticeSection | "") {
    setScope(next);
    setOperation("");
    search(query);
  }
  function reorder(index: number, direction: -1 | 1) {
    setSelected(moveQuestion(selected, index, direction));
    setAnnouncement(`Question ${index + 1} déplacée en position ${index + 1 + direction}.`);
    requestAnimationFrame(() => dialog.current?.querySelectorAll("li")[index + direction]?.scrollIntoView({ block: "nearest" }));
  }
  function toggle(q: IndividualQuestion) {
    setLastDraw([]);
    setSelected(prev => prev.includes(q) ? prev.filter(item => item !== q) : [...prev, q]);
  }
  function open(item: number | IndividualQuestion | null, selectionOnly = false) {
    if (dialog.current?.open) dialog.current.scrollTop = 0;
    setReview(selectionOnly);
    setAnnouncement("");
    setPreviewReady(false);
    setPreview(item);
    setError("");
    if (!dialog.current?.open) dialog.current?.showModal();
  }
  function launchClassroom() {
    if (!classroomMode || !selected.length || needsChoice) return;
    const params = new URLSearchParams({
      individual: "classroom",
      questionIds: selected.map(q => q.id).join(","),
      ...previewPlan,
    });
    router.push("/teacher/activities/new/student-preview?" + params);
  }
  async function confirm() {
    if (!canConfirm) return;
    setBusy(true);
    setError("");
    try {
      const ids = selected.map(q => q.id);
      if (recipient) {
        const { studentId, groupId } = recipient;
        await assignIndividualActivity({ studentId, groupId }, ids, title, seed?.sourceId);
        router.push(`/teacher/groups/${groupId}/students/${studentId}?consolidation=assigned`);
      } else {
        const id = await assignGroupActivity(groupIds, ids, title, editing?.id, seed?.sourceId);
        router.push("/teacher?activity=" + encodeURIComponent(id));
      }
    } catch {
      setError(recipient ? "L’assignation n’a pas pu être confirmée. Vérifiez la fiche de l’élève avant de réessayer."
        : "L’assignation n’a pas pu être confirmée. Vérifiez les activités du groupe avant de réessayer.");
      setBusy(false);
    }
  }
  return <main className="individual ind-picker" data-audience={target ? "student" : "groups"} data-theme={light ? "light" : "dark"}>
    <div ref={scrollArea} className="ind-scroll">
    <header className="ind-banner">
      {(classroomMode || studentUrl || groupUrl) && <Link href={studentUrl ?? groupUrl ?? "/teacher"}>← {target ? "Fiche de l’élève" : groupUrl ? "Retour au groupe" : "Espace enseignant"}</Link>}
      <div><h1>{classroomMode ? "Mode classe" : editing ? "Modifier une activité" : "Créer une activité"}{target && <> pour <strong>{target.displayLabel}</strong></>}</h1>
        <p>{classroomMode ? "Animez une activité avec Socrato sans l’assigner aux élèves." : target ? "Assignation individuelle" + (groupName ? " · " + groupName : "") : editing ? "Activité de groupe" : "Pour un groupe ou un élève"}</p></div>
      <button onClick={() => setLight(!light)} aria-label={light ? "Thème sombre" : "Thème clair"}>{light ? "☾" : "☀"}</button>
    </header>
    <div className="ind-body" data-practice-start={step === 1}>
      {step === 1 && <EntryChoices by={path.by} onChoose={navigate}/>}
      {(byNotion || step > 1) && <nav aria-label="Étapes de création">
        <CreationSteps step={step} labels={[
          byNotion ? periodLabel ?? "Période" : section ? "Section " + section : "Section",
          byNotion ? "Notion" : periodLabel ?? "Période",
          "Questions", finalStep,
        ]}
          onFirst={() => navigate({ by: path.by })}
          onSecond={() => navigate(byNotion ? { by: "notion", period } : { by: "section", section })}
          canFinish={selected.length > 0} onFinish={() => open(null, !!classroomMode)}/>
        {step > 1 && <button className="ind-switch" onClick={() => navigate(byNotion ? { by: "section" } : { by: "notion", period })}>
          {byNotion ? "Créer par section" : "Créer par notion historique"} →
        </button>}
      </nav>}
      <div className="ind-question-heading">
        <h2 tabIndex={-1} ref={heading}>{step === 3 ? (byNotion ? pool[0]?.notion : "Choisissez les questions")
          : byNotion && period ? "Choisissez une notion historique"
          : byNotion || section ? "Choisissez une période historique" : "Pratiquer une section"}</h2>
        {step === 3 && <div className="ind-draw" role="group" aria-label="Sélection aléatoire">
          <span className="ind-draw-count">
            <select aria-label="Nombre de questions à ajouter au hasard" value={count} disabled={!count}
              onChange={event => setDrawCount(Number(event.target.value))}>
              {!count && <option value={0}>0 question</option>}
              {remaining.map((_, i) => <option key={i + 1} value={i + 1}>{countLabel(i + 1)}</option>)}
            </select>
          </span>
          <button type="button" className="ind-primary" disabled={!count} onClick={draw}
            title="Tirer parmi les questions affichées non sélectionnées">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h2c5 0 9 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5M14 9c2-2 3-3 5-3h2m-3-3 3 3-3 3"/>
            </svg>
            Ajouter au hasard
          </button>
        </div>}
      </div>
      {step === 3 && byNotion && <div className="ind-scopes" role="group" aria-label="Filtrer par section">
        <button aria-pressed={!scope} onClick={() => changeScope("")}>Toutes ({pool.length})</button>
        {sections.map(([key]) => {
          const total = pool.filter(q => q.section === key).length;
          return total ? <button key={key} aria-pressed={scope === key} onClick={() => changeScope(key)}>Section {key} ({total})</button> : null;
        })}
      </div>}
      {step === 3 && <div role="search" className="ind-search">
        <div className="ind-search-field">
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round">
            <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
          </svg>
          <input type="search" ref={searchInput} aria-label="Rechercher une question ou une notion historique"
            placeholder={byNotion ? "Rechercher une question…" : "Rechercher une question ou une notion…"} value={query}
            onChange={event => search(event.target.value)}
            onKeyDown={event => { if (event.key === "Escape" && query) { event.preventDefault(); search(""); } }} />
          {query && <button type="button" aria-label="Effacer la recherche" title="Effacer la recherche"
            onClick={() => { search(""); searchInput.current?.focus({ preventScroll: true }); }}>×</button>}
        </div>
        {operations.length > 0 && (!scope || scope === "A") && <select className="ind-operation"
          aria-label="Filtrer par opération intellectuelle" value={operation}
          onChange={event => { setOperation(event.target.value); search(query); }}>
          <option value="">Toutes les opérations</option>
          <optgroup label="Opérations intellectuelles · Section A">
            {operations.map(label => <option key={label}>{label}</option>)}
          </optgroup>
        </select>}
        <span role="status">{countLabel(visible.length)}{visible.length !== scoped.length && " sur " + scoped.length}</span>
      </div>}
      {step === 3 && (lastDraw.length > 0 || (visible.length > 0 && !count)) && <div className="ind-draw-result">
        <span role="status">{lastDraw.length > 0 && countLabel(lastDraw.length) + (lastDraw.length === 1 ? " ajoutée. " : " ajoutées. ")}
          {!count && "Toutes les questions affichées sont sélectionnées."}</span>
        {lastDraw.length > 0 && <button type="button" onClick={undoDraw}>Annuler le tirage</button>}
      </div>}
      {step === 3 && !visible.length && <div className="ind-no-results">
        Aucune question ne correspond à ces critères. <button onClick={() => { changeScope(""); search(""); }}>Effacer les filtres</button>
      </div>}
      {step === 1 && !byNotion ? <>
        <PracticeChoices showExams={!classroomMode} selected={selected} onChoose={key => navigate({ by: "section", section: key })}/>
        {SHOW_ADVANCED_CREATOR && !classroomMode && !target && !editing && !selected.length && <Link className="ind-advanced" href="/teacher/activities/new?mode=advanced">Création avancée et sélection aléatoire →</Link>}
      </> : !period ? <HistoricalPeriodPicker
        availableLabel={id => {
          const items = available.filter(q => q.periodId === id);
          const total = groupByNotion(items).length;
          return items.length ? (byNotion ? total + (total === 1 ? " notion · " : " notions · ") : "") + countLabel(items.length) : null;
        }}
        onSelect={id => navigate({ ...path, period: id })}
      /> : step === 2 ? <NotionChoices questions={inPeriod} selected={selected}
        onChoose={id => navigate({ by: "notion", period, notionId: id })}/>
      : <div className="ind-notions">{questionGroups.map(items => {
        const first = items[0];
        return <section key={byNotion ? first.section : first.notionId} className="ind-notion">
          <h3>{byNotion ? "Section " + first.section : first.notion}</h3>
          {items.map(q => {
            const index = selected.indexOf(q);
            return <div key={q.id} className="ind-question">
              <button className="ind-toggle" aria-pressed={index >= 0} onClick={() => toggle(q)}>
                <span aria-hidden>{index < 0 ? "+" : "✓ " + (index + 1)}</span>
                <span>
                  {q.prompt}
                  <small data-icon={q.icon}>{q.icon && <QuestionIcon icon={q.icon}/>}<span>{q.label}{q.operation && q.label !== q.operation && " · " + q.operation}</span></small>
                </span>
              </button>
              <button type="button" className="ind-eye" aria-haspopup="dialog" onClick={() => open(q)}
                aria-label={"Aperçu de la question · " + q.prompt} title="Voir la question et ses documents">
                <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>
                </svg>
              </button>
            </div>;
          })}
        </section>;
      })}</div>}
    </div>
    </div>
    {selected.length > 0 && <aside className="ind-dock" aria-label="Actions de l’activité">
      <button className="ind-summary" aria-haspopup="dialog" onClick={() => open(null, true)}>
        <strong>Ma sélection · {countLabel(selected.length)}</strong>
        <span className="ind-summary-meta" aria-live="polite">
          <SectionCounts items={selected}/><Duration minutes={minutes}/>
        </span>
      </button>
      {(step === 3 || !!section) && <button onClick={() => navigate(byNotion ? { by: "notion", period } : { by: "section" })}>
        {byNotion ? "+ Ajouter une notion" : "+ Ajouter une section"}
      </button>}
      {!classroomMode && <button onClick={() => open(0)}>Aperçu élève</button>}
      {classroomMode ? <button className="ind-primary" onClick={launchClassroom}>Lancer en classe →</button>
        : <button className="ind-primary" onClick={() => open(null)}>{continueLabel}</button>}
    </aside>}
    <dialog ref={dialog} aria-labelledby="ind-dialog-title" className={current ? "ind-preview" : ""}
      onCancel={event => { if (busy) event.preventDefault(); }} onClose={() => setPreview(null)}>
      <header><h2 id="ind-dialog-title">{single ? "Aperçu de la question" : current ? "Aperçu élève" : review ? "Ma sélection · " + countLabel(selected.length) : editing ? "Confirmer les modifications" : target ? "4 · Assignation individuelle" : "4 · Choisir les destinataires"}</h2>
        {single && <div className="ind-preview-info">
          <Duration minutes={questionMinutes(single)}/>
          {selected.includes(single) ? <strong>✓ Dans la sélection</strong> :
            <button className="ind-primary" onClick={() => { toggle(single); dialog.current?.close(); }}>+ Ajouter à la sélection</button>}
        </div>}
        {current && !single && <nav className="ind-preview-nav" aria-label="Parcourir la sélection">
          {selected.length > 1 && <button type="button" aria-label="Question précédente" title="Question précédente"
            disabled={!previewReady || previewIndex === 0} onClick={() => stepPreview(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
          </button>}
          <span role="status" aria-atomic="true">
            <strong>Question {previewIndex + 1} sur {selected.length}</strong>
            <small>Section {current.section} · {current.notion}</small>
          </span>
          {selected.length > 1 && <button type="button" aria-label="Question suivante" title="Question suivante"
            disabled={!previewReady || previewIndex === selected.length - 1} onClick={() => stepPreview(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
          </button>}
        </nav>}
        <button disabled={busy} aria-label="Fermer" onClick={() => dialog.current?.close()}>×</button></header>
      {current && needsWizard ? null : current ? <iframe ref={previewFrame} key={single?.id ?? "selection"} title="Activité en mode élève" src={"/teacher/activities/new/student-preview?" + new URLSearchParams({
        ...(target ? { individual: "1" } : { individual: "group", title: title.trim() }),
        ...previewPlan,
        questionIds: single ? single.id : selected.map(q => q.id).join(","),
      })} /> : <>
        {review || classroomMode ? null : target ? <p><strong>{target.displayLabel}</strong> {groupName && " · " + groupName} · {countLabel(selected.length)}</p> : <>
          <AssignmentRecipients groups={groups} groupIds={groupIds} student={student} disabled={busy} editing={!!editing}
            onGroups={ids => { setError(""); setGroupIds(ids); }}
            onStudent={next => { setError(""); setStudent(next); }}/>
          <label className="ind-title">Titre de l’activité
            <input value={title} disabled={busy} maxLength={150} onChange={e => setTitle(e.target.value)} placeholder="Titre automatique si laissé vide" />
          </label>
          <p role="status">{countLabel(selected.length)} · {student && <>Uniquement {student.displayLabel} · </>}
            {groupIds.length === 0 ? "Aucun groupe sélectionné" :
              groups.filter(g => groupIds.includes(g.id)).map(g => g.name).join(", ")}</p>
        </>}
        <QuestionOrder selected={selected} busy={busy} onMove={reorder} onRemove={q => {
          toggle(q);
          if (selected.length === 1) dialog.current?.close();
        }}/>
        <span className="sr-only" role="status">{announcement}</span>
        {error && <p role="alert">{error}</p>}
        {review || classroomMode ? <footer>
          <button onClick={() => dialog.current?.close()}>Continuer la sélection</button>
          {classroomMode ? <button className="ind-primary" onClick={launchClassroom}>Lancer en classe →</button>
            : <button className="ind-primary" onClick={() => open(null)}>{continueLabel}</button>}
        </footer> : <footer><button disabled={busy} onClick={() => dialog.current?.close()}>Annuler</button>
        <button className="ind-primary" disabled={!canConfirm} onClick={confirm}>{busy ? "Envoi en cours…" : editing ? "Enregistrer les modifications" : recipient ? "Assigner à l’élève" : "Assigner aux élèves"}</button></footer>}
      </>}
    </dialog>
    <dialog ref={wizard} className="ind-plan-wizard" aria-labelledby="section-c-choice"
      onCancel={event => { event.preventDefault(); leaveWizard(); }}>
      <header><strong>Section C · Première utilisation</strong>
        <button aria-label="Fermer sans choisir" disabled={savingChoice} onClick={leaveWizard}>×</button>
      </header>
      <h2 id="section-c-choice">Choisissez le plan de rédaction de vos élèves</h2>
      <p>Ce choix s’appliquera à toutes vos prochaines activités de section C, y compris en mode classe.</p>
      <strong className="ind-plan-subject">Exemple · Les causes de la fédération canadienne de 1867</strong>
      <div className="ind-plan-options">
        <button disabled={savingChoice} onClick={() => choosePlan("schema")}>
          <strong>Schéma inspiré du Ministère</strong>
          <span>4 cases</span>
          <small>Deux éléments de réponse, chacun accompagné d’une explication appuyée sur des faits.</small>
          <PlanExample method="schema" />
        </button>
        <button disabled={savingChoice} onClick={() => choosePlan("arp")}>
          <strong>Plan ARP</strong>
          <span>6 cases</span>
          <small>Une affirmation, une raison et une preuve pour chaque élément de réponse.</small>
          <PlanExample method="arp" />
        </button>
      </div>
      {savingChoice && <p role="status">Enregistrement du choix…</p>}
      {choiceError && <p role="alert">Impossible d’enregistrer votre choix. Réessayez dans un instant.</p>}
    </dialog>
  </main>;
}
