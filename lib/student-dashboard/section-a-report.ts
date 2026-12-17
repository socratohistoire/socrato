import type { LearningSessionQuestion } from "../student-learning-session/types.ts";
import type { StudentProgressResultStatus, StudentQuestionRuntimeProgress } from "../student-progress/types.ts";
import { sectionAExamples } from "./section-a-examples.ts";

const tips: Record<string, string> = {
  changes_and_continuities: "Avant → Élément déclencheur → Après. Compare le même aspect aux deux moments.",
  differences_and_similarities: "Choisis un même aspect pour les deux situations. Utilise « alors que » ou « dans les deux cas ».",
  causes_and_consequences: "Pars de l’événement. Cherche ce qui l’explique, puis ce qu’il provoque.",
  establish_facts: "Repère qui fait quoi, où et quand. Garde le fait précis demandé.",
  relationships_between_facts: "Relève un indice dans chaque document et explique ce qui les relie.",
  causal_connections: "Relie les faits dans l’ordre. À chaque flèche, explique pourquoi un fait entraîne le suivant.",
  time_and_space: "Choisis une date ou un lieu repère. Situe ensuite chaque événement par rapport à ce repère.",
};

type Runtime = StudentQuestionRuntimeProgress & { result?: { status: StudentProgressResultStatus } };
type Operation = { id: string; label: string; counts: Record<StudentProgressResultStatus, number> };
type Review = { number: number; focus: string; example?: string; tip: string };
export type SectionAReport = {
  operations: Operation[];
  strengths: string[];
  priorities: Review[];
  tip?: string;
  unavailable: number;
};

function outcome(state: Runtime): StudentProgressResultStatus | undefined {
  const result = state.result?.status ?? state.resultStatus;
  const analysis = state.lastAnalysis;
  // Le moteur utilise aussi « to_consolidate » pour les réponses encore partielles.
  if (analysis && analysis.pedagogicalOutcome !== "satisfactory") return "to_work_on";
  if (result === "to_work_on") return result;
  if (!result && !analysis) return;
  return result === "to_consolidate" || state.hintRequestCount > 0 || state.hintLevel > 0
    || state.attemptNumber > 1 || analysis?.sectionA?.items.some(item => item.level > 0)
    ? "to_consolidate" : "mastered";
}

function feedback(question: LearningSessionQuestion, state: Runtime, number: number): Review {
  const entry = sectionAExamples[question.id];
  const target = state.lastAnalysis?.sectionA?.target ?? 0;
  const choice = question.answerOptions?.find(option => option.correct);
  const example = entry?.example ?? (choice && (choice.text || choice.imageAlt || "Choix " + choice.label));
  const focus = entry?.focus?.[target] ?? entry?.focus?.[0] ?? (choice
    ? "Compare le choix retenu avec la bonne réponse et repère ce qui les distingue."
    : question.timelineInteraction ? "Replace les événements dans l’ordre en partant de la date la plus ancienne."
    : "Vérifie les associations en reliant chaque élément à un indice.");
  return { number, focus, example, tip: tips[question.primaryOperationId] ?? "Repère le verbe de la consigne et l’information demandée." };
}

export function createSectionAReport(questions: readonly LearningSessionQuestion[], states?: readonly Runtime[] | null): SectionAReport | undefined {
  if (!states?.length || !questions.length || questions.some(q => q.format === "development-150")) return;
  const byId = new Map(questions.map(q => [q.id, q]));
  const operations = new Map<string, Operation>();
  const strengths = new Set<string>();
  const priorities: Review[] = [];
  const correct: number[] = [];
  let unavailable = 0;
  let practiceTip: string | undefined;
  for (const [index, state] of states.entries()) {
    if (state.status !== "completed" || state.skippedWithoutEvaluation) continue;
    const question = byId.get(state.questionId);
    const status = outcome(state);
    if (!question || !status) {
      unavailable++;
      continue;
    }
    const id = question.primaryOperationId;
    const label = question.intellectualOperations.find(op => op.id === id)?.label ?? "Opération travaillée";
    const operation = operations.get(id) ?? { id, label, counts: { mastered: 0, to_consolidate: 0, to_work_on: 0 } };
    operation.counts[status]++;
    operations.set(id, operation);
    const observation = state.lastAnalysis?.observedStrengths?.find(s =>
      /^Tu (as |relèves |identifies |expliques |montres |distingues |reconnais )/u.test(s)
      && s.length <= 170 && !/[?«»\n]|\b(mais|reste|manque|cependant|pourrais|dois)\b/iu.test(s));
    if (observation) strengths.add(observation.trim());
    else if (state.lastAnalysis?.sectionA && status === "to_work_on") {
      const parts = state.lastAnalysis.sectionA.items;
      const accepted = parts.filter(item => item.status === "accepted").length;
      if (accepted) strengths.add("À la question " + (index + 1) + ", tu as bien expliqué " + accepted + " des " + parts.length + " éléments demandés.");
    }
    if (status === "to_work_on") {
      if (priorities.length < 2) priorities.push(feedback(question, state, index + 1));
    } else {
      correct.push(index + 1);
      if (status === "to_consolidate" || !practiceTip) practiceTip = tips[id];
    }
  }
  if (!strengths.size && correct.length) {
    strengths.add(correct.length === 1 ? "Tu as réussi la question " + correct[0] + "."
      : "Tu as réussi " + correct.length + " questions dans cette activité.");
  }
  return { operations: [...operations.values()], strengths: [...strengths].slice(0, 2), priorities,
    tip: priorities[0]?.tip ?? practiceTip, unavailable };
}
