"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { SECONDARY_FOUR_PERIODS } from "@/lib/pedagogical-reference/secondary-four";
import type { IndividualQuestion, PracticeSection } from "@/lib/teacher-activity-creator/individual";
import { drawQuestions, filterIndividualQuestions } from "@/lib/teacher-activity-creator/question-search";
import { assignGroupActivity, assignIndividualActivity } from "./actions";
import "./individual-creator.css";

const sections = [
  ["A", "Réaliser des opérations intellectuelles"],
  ["B", "Caractériser une période de l’histoire du Québec et du Canada"],
  ["C", "Interpréter une réalité sociale"],
] as const;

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

type PickerProps = {
  questions: IndividualQuestion[];
  initialId?: string;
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
  editing?: { id: string; title: string; ids: string[] };
});

export function ActivityPicker({ classroomMode, target, groupName, groups, initialGroups, questions, initialId, editing }: PickerProps) {
  const router = useRouter();
  const initial = questions.find(q => q.id === initialId);
  const [light, setLight] = useState(false);
  const [section, setSection] = useState<PracticeSection | null>(initial?.section ?? null);
  const [period, setPeriod] = useState<string | null>(initial?.periodId ?? null);
  const [query, setQuery] = useState("");
  const [drawCount, setDrawCount] = useState(1);
  const [lastDraw, setLastDraw] = useState<IndividualQuestion[]>([]);
  const searchInput = useRef<HTMLInputElement>(null);
  const [selected, setSelected] = useState<IndividualQuestion[]>(() => editing
    ? editing.ids.flatMap(id => questions.find(q => q.id === id) ?? []) : initial ? [initial] : []);
  const [groupIds, setGroupIds] = useState<string[]>(() => groups?.filter(g => initialGroups?.includes(g.id)).map(g => g.id) ?? []);
  const [title, setTitle] = useState(editing?.title ?? "");
  const groupUrl = initialGroups?.length === 1 && !editing ? "/teacher/groups/" + initialGroups[0] : null;
  const [preview, setPreview] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const canConfirm = !classroomMode && !!selected.length && (!!target || !!groupIds.length) && !busy;
  const [error, setError] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const studentUrl = target ? `/teacher/groups/${target.groupId}/students/${target.studentId}` : null;
  const periodLabel = SECONDARY_FOUR_PERIODS.find(p => p.id === period)?.officialPeriodLabel.replace("-", "–");
  const available = questions.filter(q => q.section === section);
  const periodQuestions = available.filter(q => q.periodId === period);
  const visible = filterIndividualQuestions(periodQuestions, query);
  const remaining = visible.filter(q => !selected.includes(q));
  const count = Math.min(drawCount, remaining.length);
  const current = preview === null ? null : selected[preview];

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
  function navigate(nextSection: PracticeSection | null, nextPeriod: string | null = null) {
    setLastDraw([]);
    setDrawCount(1);
    setQuery("");
    setSection(nextSection);
    setPeriod(nextPeriod);
    window.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }
  function toggle(q: IndividualQuestion) {
    setLastDraw([]);
    setSelected(prev => prev.includes(q) ? prev.filter(item => item !== q) : [...prev, q]);
  }
  function open(index: number | null) {
    setPreview(index);
    setError("");
    dialog.current?.showModal();
  }
  function launchClassroom() {
    if (!classroomMode || !selected.length) return;
    const params = new URLSearchParams({
      individual: "classroom",
      questionIds: selected.map(q => q.id).join(","),
    });
    router.push("/teacher/activities/new/student-preview?" + params);
  }
  async function confirm() {
    if (!canConfirm) return;
    setBusy(true);
    setError("");
    try {
      const ids = selected.map(q => q.id);
      if (target) {
        await assignIndividualActivity({ studentId: target.studentId, groupId: target.groupId }, ids);
        router.push(studentUrl + "?consolidation=assigned");
      } else {
        const id = await assignGroupActivity(groupIds, ids, title, editing?.id);
        router.push("/teacher?activity=" + encodeURIComponent(id));
      }
    } catch {
      setError(target ? "L’assignation n’a pas pu être confirmée. Vérifiez la fiche de l’élève avant de réessayer."
        : "L’assignation n’a pas pu être confirmée. Vérifiez les activités du groupe avant de réessayer.");
      setBusy(false);
    }
  }
  return <main className="individual" data-audience={target ? "student" : "groups"} data-theme={light ? "light" : "dark"}>
    <header className="ind-banner">
      <Link href={studentUrl ?? groupUrl ?? "/teacher"}>← {target ? "Fiche de l’élève" : groupUrl ? "Retour au groupe" : "Espace enseignant"}</Link>
      <div><h1>{classroomMode ? "Mode classe" : editing ? "Modifier une activité" : "Créer une activité"}{target && <> pour <strong>{target.displayLabel}</strong></>}</h1>
        <p>{classroomMode ? "Animez une activité avec Socrato sans l’assigner aux élèves." : target ? "Assignation individuelle" + (groupName ? " · " + groupName : "") : "Activité de groupe"}</p></div>
      <button onClick={() => setLight(!light)} aria-label={light ? "Thème sombre" : "Thème clair"}>{light ? "☾" : "☀"}</button>
    </header>
    <div className="ind-body" data-selected={!!selected.length}>
      <nav aria-label="Étapes de création">
        <button aria-current={!section ? "step" : undefined} onClick={() => navigate(null)}>1 · {section ? "Section " + section : "Section"}</button>
        <span>›</span>
        <button disabled={!section} aria-current={section && !period ? "step" : undefined} onClick={() => navigate(section)}>2 · {periodLabel ?? "Période"}</button>
        <span>›</span>
        <span aria-current={period ? "step" : undefined}>3 · Questions</span>
      </nav>
      <div className="ind-question-heading">
        <h2 tabIndex={-1} ref={heading}>{!section ? "Que souhaitez-vous pratiquer ?" : !period ? "Choisissez une période historique" : "Choisissez les questions"}</h2>
        {period && <div className="ind-draw" role="group" aria-label="Sélection aléatoire">
          <span className="ind-draw-count">
            <select aria-label="Nombre de questions à ajouter au hasard" value={count} disabled={!count}
              onChange={event => setDrawCount(Number(event.target.value))}>
              {!count && <option value={0}>0 question</option>}
              {remaining.map((_, i) => <option key={i + 1} value={i + 1}>{countLabel(i + 1)}</option>)}
            </select>
          </span>
          <button type="button" className="ind-primary" disabled={!count} onClick={draw}
            title={query.trim() ? "Tirer parmi les résultats de la recherche" : "Tirer dans cette section et cette période"}>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 6h2c5 0 9 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.5M14 9c2-2 3-3 5-3h2m-3-3 3 3-3 3"/>
            </svg>
            Ajouter au hasard
          </button>
        </div>}
      </div>
      {period && <div role="search" className="ind-search">
        <div className="ind-search-field">
          <svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round">
            <circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>
          </svg>
          <input type="search" ref={searchInput} aria-label="Rechercher une question ou une notion historique"
            placeholder="Rechercher une question ou une notion…" value={query}
            onChange={event => search(event.target.value)}
            onKeyDown={event => { if (event.key === "Escape" && query) { event.preventDefault(); search(""); } }} />
          {query && <button type="button" aria-label="Effacer la recherche" title="Effacer la recherche"
            onClick={() => { search(""); searchInput.current?.focus({ preventScroll: true }); }}>×</button>}
        </div>
        <span role="status">{query.trim() ? countLabel(visible.length) + " sur " + periodQuestions.length : countLabel(periodQuestions.length)}</span>
      </div>}
      {period && (lastDraw.length > 0 || (visible.length > 0 && !count)) && <div className="ind-draw-result">
        <span role="status">{lastDraw.length > 0 && countLabel(lastDraw.length) + (lastDraw.length === 1 ? " ajoutée. " : " ajoutées. ")}
          {!count && "Toutes les questions affichées sont sélectionnées."}</span>
        {lastDraw.length > 0 && <button type="button" onClick={undoDraw}>Annuler le tirage</button>}
      </div>}
      {period && !visible.length && <p className="ind-no-results">Aucun résultat pour cette section et cette période. Essayez un autre mot-clé ou effacez la recherche.</p>}
      {!section ? <>
        <div className="ind-choices">
          {sections.map(([key, title]) => <button key={key} onClick={() => navigate(key)}>
            <span>Pratiquer la section {key}</span><strong>{title}</strong>
            <small>{selected.some(q => q.section === key) ? countLabel(selected.filter(q => q.section === key).length) + " dans l’activité" : "Choisir la période"} <span aria-hidden>→</span></small>
          </button>)}
        </div>
        {!classroomMode && <div className="ind-exams">{["Épreuve par période historique", "Simulation d’épreuve ministérielle"].map(label =>
          <button key={label} disabled>{label}<small>À venir</small></button>)}</div>}
        {!classroomMode && !target && !editing && !selected.length && <Link className="ind-advanced" href="/teacher/activities/new?mode=advanced">Création avancée et sélection aléatoire →</Link>}
      </> : !period ? <div className="ind-choices ind-periods">
        {SECONDARY_FOUR_PERIODS.map(p => {
          const count = available.filter(q => q.periodId === p.id).length;
          return <button key={p.id} disabled={!count} onClick={() => navigate(section, p.id)}>
            <span>{p.officialPeriodLabel.replace("-", "–")}</span><strong>{p.officialSocialReality}</strong>
            <small>{count ? countLabel(count) : "À venir"}{count > 0 && <span aria-hidden>→</span>}</small>
          </button>;
        })}
      </div> : <div className="ind-notions">{[...new Set(visible.map(q => q.notionId))].map(notion => {
        const items = visible.filter(q => q.notionId === notion);
        return <section key={notion} className="ind-notion">
          <h3>{items[0].notion}</h3>
          {items.map(q => {
            const index = selected.indexOf(q);
            return <button key={q.id} aria-pressed={index >= 0} onClick={() => toggle(q)}>
              <span aria-hidden>{index < 0 ? "+" : "✓ " + (index + 1)}</span>
              <span>
                {q.prompt}
                <small data-icon={q.icon}>{q.icon && <QuestionIcon icon={q.icon}/>}<span>{q.label}</span></small>
              </span>
            </button>;
          })}
        </section>;
      })}</div>}
    </div>
    {selected.length > 0 && <aside className="ind-dock" aria-label="Actions de l’activité">
      <strong aria-live="polite">{countLabel(selected.length)}</strong>
      <button disabled={!section} onClick={() => navigate(null)}>{classroomMode ? "Ajouter une autre section" : "Assigner des questions d’une autre section"}</button>
      {classroomMode ? <>
        <button onClick={() => open(null)}>Voir la sélection</button>
        <button className="ind-primary" onClick={launchClassroom}>Lancer en classe →</button>
      </> : <>
        <button onClick={() => open(0)}>Voir l’activité</button>
        <button className="ind-primary" onClick={() => open(null)}>{editing ? "Vérifier les modifications" : "Assigner l’activité"}</button>
      </>}
    </aside>}
    <dialog ref={dialog} aria-labelledby="ind-dialog-title" className={current ? "ind-preview" : ""}
      onCancel={event => { if (busy) event.preventDefault(); }} onClose={() => setPreview(null)}>
      <header><h2 id="ind-dialog-title">{classroomMode ? "Votre sélection" : current ? "Aperçu élève" : editing ? "Confirmer les modifications" : "Confirmer l’assignation"}</h2>
        {current && <select aria-label="Question à afficher" value="" onChange={e => setPreview(Number(e.target.value))}>
          <option disabled value="">Aperçu à partir de la question {(preview ?? 0) + 1}</option>
          {selected.map((q, i) => <option key={q.id} value={i}>{i+1} · Section {q.section} · {q.notion}</option>)}
        </select>}
        <button disabled={busy} aria-label="Fermer" onClick={() => dialog.current?.close()}>×</button></header>
      {current ? <iframe key={current.id} title="Activité en mode élève" src={"/teacher/activities/new/student-preview?" + new URLSearchParams({
        ...(target ? { individual: "1" } : { individual: "group", title: title.trim() }),
        questionIds: selected.slice(preview ?? 0).map(q => q.id).join(","),
      })} /> : <>
        {classroomMode ? null : target ? <p><strong>{target.displayLabel}</strong> {groupName && " · " + groupName} · {countLabel(selected.length)}</p> : <>
          <fieldset className="ind-recipients" disabled={busy}>
            <legend>À quels groupes souhaitez-vous assigner l’activité ?</legend>
            {groups.length ? <div>{groups.map(group => <label key={group.id}>
              <input type="checkbox" checked={groupIds.includes(group.id)} onChange={() => {
                setError("");
                setGroupIds(prev => prev.includes(group.id) ? prev.filter(id => id !== group.id) : [...prev, group.id]);
              }}/>
              <span>{group.name}</span><small>{group.studentCount} élève{group.studentCount > 1 ? "s" : ""}</small>
            </label>)}</div> : <p>Aucun groupe disponible. <Link href="/teacher#groupes">Gérer mes groupes</Link></p>}
          </fieldset>
          <label className="ind-title">Titre de l’activité
            <input value={title} disabled={busy} maxLength={150} onChange={e => setTitle(e.target.value)} placeholder="Titre automatique si laissé vide" />
          </label>
          <p role="status">{countLabel(selected.length)} · {groupIds.length === 0 ? "Aucun groupe sélectionné" :
            groups.filter(g => groupIds.includes(g.id)).map(g => g.name).join(", ")}</p>
        </>}
        <ol>{selected.map(q => <li key={q.id}>
          <small>Section {q.section} · {q.periodId.replace("-", "–")} · {q.notion}</small>{q.prompt}
          <button disabled={busy} aria-label={"Retirer " + q.prompt} onClick={() => { toggle(q); if (selected.length === 1) dialog.current?.close(); }}>Retirer</button>
        </li>)}</ol>
        {error && <p role="alert">{error}</p>}
        {classroomMode ? <footer>
          <button onClick={() => dialog.current?.close()}>Modifier la sélection</button>
          <button className="ind-primary" onClick={launchClassroom}>Lancer en classe →</button>
        </footer> : <footer><button disabled={busy} onClick={() => dialog.current?.close()}>Annuler</button>
        <button className="ind-primary" disabled={!canConfirm} onClick={confirm}>{busy ? "Envoi en cours…" : editing ? "Enregistrer les modifications" : "Confirmer l’assignation"}</button></footer>}
      </>}
    </dialog>
  </main>;
}
