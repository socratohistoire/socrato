import { SECONDARY_FOUR_PERIODS } from "@/lib/pedagogical-reference/secondary-four";
import type { IndividualQuestion, PracticeSection } from "@/lib/teacher-activity-creator/individual";
import { groupByNotion } from "@/lib/teacher-activity-creator/question-search";

export const sections = [
  ["A", "Réaliser des opérations intellectuelles"],
  ["B", "Caractériser une période de l’histoire du Québec et du Canada"],
  ["C", "Interpréter une réalité sociale"],
] as const;

export function PracticeChoices({ disabled = false, showExams = true, selected = [], onChoose }: {
  disabled?: boolean;
  showExams?: boolean;
  selected?: readonly IndividualQuestion[];
  onChoose: (section: PracticeSection) => void;
}) {
  return <>
    <div className="practice-section-grid">
      {sections.map(([key, title]) => {
        const count = selected.filter(q => q.section === key).length;
        return <button key={key} type="button" className={`practice-section-button practice-section-button--${key.toLowerCase()}`}
          disabled={disabled} onClick={() => onChoose(key)}>
          <span className="practice-section-letter">Section {key}</span>
          <strong>{title}</strong>
          {count > 0 && <small>{count} question{count > 1 ? "s" : ""} dans l’activité</small>}
          <span className="practice-section-arrow" aria-hidden="true">↗</span>
        </button>;
      })}
    </div>
    {showExams && <>
      <h2 id="period-exams-title">Épreuves par période historique <span className="practice-soon">À venir</span></h2>
      <div className="period-exam-grid" role="group" aria-labelledby="period-exams-title">
        {SECONDARY_FOUR_PERIODS.map(period =>
          <button key={period.id} type="button" className="practice-section-button period-exam" disabled>
            <span className="sr-only">Épreuve · Période historique </span>
            <strong>{period.officialPeriodLabel.replace("-", "–")}</strong>
            <span className="period-topic">{period.officialSocialReality}</span>
          </button>)}
      </div>
      <button type="button" className="practice-section-button exam-simulation" disabled>
        <svg className="creator-icon" viewBox="0 0 24 24" aria-hidden="true">
          <path d="m3 9 9-5 9 5M5 10v9M9 10v9M15 10v9M19 10v9M3 20h18"/>
        </svg>
        <strong>Simulation d’épreuve ministérielle</strong>
        <span className="practice-soon">À venir</span>
      </button>
    </>}
  </>;
}

export type Path =
  | { by: "section"; section?: PracticeSection; period?: string }
  | { by: "notion"; period?: string; notionId?: string };

export function EntryChoices({ by, onChoose }: { by: Path["by"]; onChoose: (path: Path) => void }) {
  return <div className="ind-paths" role="group" aria-label="Mode de création">
    {(["section", "notion"] as const).map(mode =>
      <button key={mode} aria-pressed={by === mode} onClick={() => onChoose({ by: mode })}>
        <svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinejoin="round" strokeLinecap="round">
          {mode === "section" ? <>
            <rect x="3" y="3" width="18" height="5" rx="1.5"/>
            <rect x="3" y="11" width="7.5" height="10" rx="1.5"/>
            <rect x="13.5" y="11" width="7.5" height="10" rx="1.5"/>
          </> : <path d="M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4Q16 3 12 6v15M5 9l4 1m-4 3 4 1m6-4 4-1m-4 5 4-1"/>}
        </svg>
        <span><strong>{mode === "section" ? "Par section" : "Par notion historique"}</strong>
          <small>{mode === "section" ? "Cibler une section de l’épreuve ministérielle" : "Réviser un sujet en combinant les sections A, B et C"}</small>
        </span>
        <span className="ind-check" aria-hidden="true">{by === mode ? "✓" : ""}</span>
      </button>)}
  </div>;
}

export function CreationSteps({ step, labels, onFirst, onSecond, onFinish, canFinish }: {
  step: number;
  labels: [string, string, string, string];
  onFirst: () => void;
  onSecond: () => void;
  onFinish: () => void;
  canFinish: boolean;
}) {
  const actions = [onFirst, onSecond, null, onFinish];
  return <ol className="ind-steps">
    {labels.map((label, i) => {
      const number = i + 1;
      const complete = number < step;
      const action = actions[i];
      const content = <>
        <span className="sr-only">Étape {number}{complete && " terminée"} · </span>
        <span className="ind-step-number" aria-hidden="true">{complete
          ? <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m3 8 3 3 7-7"/>
            </svg> : number}</span>
        <span>{label}</span>
      </>;
      return <li key={number} data-complete={complete} aria-current={number === step ? "step" : undefined}>
        {action && number !== step
          ? <button type="button" disabled={number === 4 ? !canFinish : number > step} onClick={action}>{content}</button>
          : <span>{content}</span>}
      </li>;
    })}
  </ol>;
}

export function Duration({ minutes }: { minutes: number }) {
  return <span className="ind-duration" title="Durée estimée selon le type de question, sans limite de temps">
    <svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>
    </svg>
    Environ {minutes} min
  </span>;
}

export function SectionCounts({ items }: { items: IndividualQuestion[] }) {
  return <span className="ind-counts">{sections.map(([key]) => {
    const total = items.filter(q => q.section === key).length;
    return total ? <span key={key}><b>{key}</b> {total}</span> : null;
  })}</span>;
}

export function NotionChoices({ questions, selected, onChoose }: {
  questions: IndividualQuestion[];
  selected: IndividualQuestion[];
  onChoose: (notionId: string) => void;
}) {
  return <div className="ind-topics">{groupByNotion(questions).map(items => {
    const { notion, notionId } = items[0];
    const count = items.filter(q => selected.includes(q)).length;
    return <button key={notionId} onClick={() => onChoose(notionId)}>
      <strong>{notion}</strong>
      <span className="ind-topic-info"><SectionCounts items={items}/>
        {count > 0 && <small>✓ {count} dans l’activité</small>}
      </span>
      <span aria-hidden="true">→</span>
    </button>;
  })}</div>;
}

export function QuestionOrder({ selected, busy, onMove, onRemove }: {
  selected: IndividualQuestion[];
  busy: boolean;
  onMove: (index: number, direction: -1 | 1) => void;
  onRemove: (q: IndividualQuestion) => void;
}) {
  return <ol className="ind-order">{selected.map((q, i) =>
    <li key={q.id}>
      <span className="ind-number">{i + 1}</span>
      <div><small>Section {q.section} · {q.periodId.replace("-", "–")} · {q.notion}</small>{q.prompt}</div>
      <div className="ind-move">
        {selected.length > 1 && ([-1, 1] as const).map(direction => {
          const label = (direction === -1 ? "Monter" : "Descendre") + " la question " + (i + 1);
          return <button key={direction} title={label} aria-label={label} disabled={busy || !selected[i + direction]}
            onClick={() => onMove(i, direction)}>{direction === -1 ? "↑" : "↓"}</button>;
        })}
        <button disabled={busy} title="Retirer" aria-label={"Retirer la question " + (i + 1)} onClick={() => onRemove(q)}>Retirer</button>
      </div>
    </li>)}</ol>;
}
