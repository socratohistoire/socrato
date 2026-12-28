import { SECONDARY_FOUR_KNOWLEDGE_HEADINGS } from "../pedagogical-reference/secondary-four.ts";
import type { ActivityStatus, ActivityType, HistoricalPeriod, HistoricalKnowledge, IntellectualOperation, ProgressStatus, StudentActivity } from "./types.ts";

export const DASHBOARD_LABELS = {
  title: "Mon tableau de bord",
  operations: "Mes opérations intellectuelles",
  knowledge: "Mes connaissances historiques",
  activities: "Mes activités",
  summary: "Bilan et recommandations de Socrato",
} as const;

export const PROGRESS_STATUS_LABELS: Record<ProgressStatus, string> = {
  mastered: "Maîtrisée", consolidate: "Maîtrisée avec l’aide de Socrato", needs_work: "À travailler", covered: "Abordée", not_assessed: "Non travaillée",
};

export const ACTIVITY_STATUS_LABELS: Record<ActivityStatus, string> = {
  not_started: "À commencer", in_progress: "En cours", completed: "Terminée",
};

export const ACTIVITY_TYPE_LABELS: Record<ActivityType, string> = {
  revision: "Activité de révision", enrichment: "Activité d’enrichissement", development: "Question à développement",
};

export function isNewAssignment(activity: StudentActivity) {
  return activity.origin === "teacher_assigned" && activity.isRecent && activity.activityStatus === "not_started";
}

export function getActivityActionLabel(activity: StudentActivity): string {
  if (activity.activityStatus === "completed") return "Consulter mon bilan";
  return activity.activityStatus === "not_started" ? "Commencer l’activité" : "Poursuivre l’activité";
}

export function getWorkedOperations(items: IntellectualOperation[]): IntellectualOperation[] {
  return items.filter(({ status }) => status !== "not_assessed");
}

export function getWorkedHistoricalKnowledge(items: HistoricalKnowledge[]): HistoricalKnowledge[] {
  return items.filter(({ status }) => status !== "not_assessed");
}

export function getNotionsHistoricalPeriod(notionIds: readonly string[]): HistoricalPeriod {
  const ranges = notionIds.flatMap((id) => {
    const periodId = SECONDARY_FOUR_KNOWLEDGE_HEADINGS.find((heading) => heading.id === id)?.periodId;
    const match = periodId?.match(/^(\d{4})-(\d{4}|present)$/);
    return match ? [{ start: Number(match[1]), end: match[2] === "present" ? Infinity : Number(match[2]) }] : [];
  });
  if (!ranges.length) return { displayLabel: "Histoire du Québec et du Canada" };
  const startYear = Math.min(...ranges.map(({ start }) => start));
  const endYear = Math.max(...ranges.map(({ end }) => end));
  return Number.isFinite(endYear) ? { startYear, endYear } : { displayLabel: `${startYear} à nos jours` };
}
