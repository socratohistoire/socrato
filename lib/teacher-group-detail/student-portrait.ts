import type { StudentQuestionRuntimeProgress } from "../student-progress/types.ts";
import type { TeacherGroupActivityState } from "./types.ts";

export type PortraitActivity = {
  id: string;
  title: string;
  personal: boolean;
  date: string;
  state: TeacherGroupActivityState;
  percent: number;
  publication: "published" | "suspended" | "archived";
};

// Les activités sont déjà ordonnées de la plus récente à la plus ancienne.
export function studentActivityLists(activities: PortraitActivity[], requested?: string) {
  const active = activities.filter(a => a.publication === "published" && a.state === "in_progress");
  const waiting = activities.filter(a => a.publication === "published" && a.state === "not_started");
  const history = activities.filter(a => a.state === "completed");
  return {
    group: active.filter(a => !a.personal),
    individual: active.filter(a => a.personal),
    waiting,
    history,
    selected: requested ? activities.find(a => a.id === requested) : active[0] ?? waiting[0] ?? history[0],
  };
}

const suggestions: Record<string, string> = {
  time_and_space: "Demander à l’élève de placer deux faits sur une ligne du temps et de les situer sur une carte.",
  establish_facts: "Demander à l’élève de relever dans le document qui agit, à quel moment et de quelle façon.",
  differences_and_similarities: "Faire comparer les deux situations à partir d’un même critère.",
  causes_and_consequences: "Proposer un guidage sur les causes et les conséquences.",
  changes_and_continuities: "Faire décrire la situation avant et après un événement, puis relever ce qui demeure.",
  relationships_between_facts: "Faire expliquer le lien entre deux faits en une phrase.",
  causal_connections: "Faire relier une cause, un événement et une conséquence en expliquant chaque lien.",
  characterize_period: "Faire choisir deux caractéristiques de la période et justifier chacune par un fait.",
};

type Operation = { id: string; label: string; status: "mastered" | "consolidate" | "needs_work" | "covered" };

type Evidence = "first" | "retry" | "assisted" | "partial" | "missing" | "unassessed" | "legacy";
export const evidenceLabels: Record<Evidence, string> = {
  first: "Démontrée au premier essai",
  retry: "Démontrée après une reprise",
  assisted: "Démontrée avec indice",
  partial: "Partiellement démontrée",
  missing: "Non démontrée",
  unassessed: "Non évaluée",
  legacy: "Détail indisponible",
};
type OperationExample = {
  number: number;
  prompt: string;
  attempts: number;
  hints: number;
  evidence: Evidence;
};

function operationEvidence(runtime: StudentQuestionRuntimeProgress): Evidence {
  switch (runtime.lastAnalysis?.primaryOperationPerformance) {
    case "demonstrated":
      if (runtime.hintLevel > 0 || runtime.hintRequestCount > 0) return "assisted";
      return runtime.attemptNumber > 1 ? "retry" : "first";
    case "partial": return "partial";
    case "not_demonstrated": return "missing";
    case "not_assessed": return "unassessed";
    default: return "legacy";
  }
}

// La justesse des connaissances et le résultat global de la question ne
// permettent pas, à eux seuls, de juger l’opération intellectuelle.
export function operationPortrait(
  saved: Operation[],
  runtimes: StudentQuestionRuntimeProgress[],
  questions: ReadonlyMap<string, { primaryOperationId: string; prompt: string }>,
  labels: ReadonlyMap<string, string>,
) {
  const results = new Map(saved.map(item => [item.id, item]));
  const operationExamples: Record<string, OperationExample[]> = {};
  runtimes.forEach((runtime, index) => {
    if (runtime.status !== "completed" || runtime.skippedWithoutEvaluation) return;
    const question = questions.get(runtime.questionId);
    if (!question || !labels.has(question.primaryOperationId)) return;
    const examples = operationExamples[question.primaryOperationId] ??= [];
    examples.push({
      number: index + 1, prompt: runtime.questionPrompt || question.prompt,
      attempts: runtime.attemptNumber, hints: runtime.hintRequestCount,
      evidence: operationEvidence(runtime),
    });
  });
  for (const [id, examples] of Object.entries(operationExamples)) {
    const evidence = examples.map(example => example.evidence);
    // Pour les anciens bilans, conserver le résultat enregistré si le détail manque.
    if (evidence.includes("legacy") && results.has(id)) continue;
    const status = evidence.some(e => e === "missing" || e === "partial") ? "needs_work"
      : evidence.some(e => e === "assisted" || e === "retry") ? "consolidate"
      : evidence.includes("first") ? "mastered" : "covered";
    results.set(id, { id, label: labels.get(id)!, status });
  }
  const order = { needs_work: 0, consolidate: 1, mastered: 2, covered: 3 };
  const operations = [...results.values()].sort((a, b) => order[a.status] - order[b.status]);
  return { operations, operationExamples };
}

export function studentObservations(operations: Operation[], state: TeacherGroupActivityState) {
  const mastered = operations.filter(item => item.status === "mastered");
  const assisted = operations.filter(item => item.status === "consolidate");
  const needsWork = operations.filter(item => item.status === "needs_work");
  const focus = needsWork[0] ?? assisted[0];
  const count = (n: number) => n === 1 ? "Une opération" : `${n} opérations`;
  const summary = [
    mastered.length && (mastered.length === 1 ? "Une opération réussie" : `${mastered.length} opérations réussies`),
    assisted.length && `${mastered.length ? assisted.length : count(assisted.length)} à consolider`,
    needsWork.length && `${mastered.length || assisted.length ? needsWork.length : count(needsWork.length)} à vérifier`,
  ].filter(Boolean).join(" · ");
  const fallback = state === "not_started" ? "L’élève n’a pas encore commencé cette activité."
    : state === "completed" ? "L’activité est terminée." : "Les premières observations apparaîtront après une réponse évaluée.";
  const suggestion = needsWork.length
    ? suggestions[needsWork[0].id] ?? "Revoir avec l’élève une question liée à cette opération."
    : assisted.length ? "Proposer une question similaire à résoudre sans indice." : undefined;
  return { mastered, focus, suggestion, summary: summary || fallback };
}
