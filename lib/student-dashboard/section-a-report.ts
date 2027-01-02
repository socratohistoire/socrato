import type { LearningSessionQuestion } from "../student-learning-session/types.ts";
import type { StudentProgressResultStatus, StudentQuestionRuntimeProgress } from "../student-progress/types.ts";
import { sectionAExamples } from "./section-a-examples.ts";
import { changeExamples, type ChangeExample } from "./change-examples.ts";
import { guidanceCard, type GuidanceCard } from "./guidance-bank.ts";
import { revisionTopic } from "../history-revisions/content/topics.ts";
import { precisionLabel, revisionEvidence } from "../history-revisions/evidence.ts";
import { operationTip } from "./concise-summary.ts";

type Runtime = StudentQuestionRuntimeProgress & { result?: { status: StudentProgressResultStatus } };
type Operation = { id: string; label: string; counts: Record<StudentProgressResultStatus, number>; sample?: { number: number; text: string; card?: GuidanceCard; change?: ChangeExample } };
type Review = { number: number; focus: string; example?: string; tip: string };
export type SectionAReport = {
  operations: Operation[];
  strengths: string[];
  priorities: Review[];
  revisionFocus?: Record<string, string>;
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

// Une bonne réponse à un QCM témoigne d’une reconnaissance, pas de la maîtrise de toute la notion.
const choiceStrengths: Record<string,string> = {
  "question:acte-union:multiple-choice-001": "Tu as reconnu que l’Acte d’Union réunit le Haut-Canada et le Bas-Canada.",
  "question:acte-union:multiple-choice-002": "Tu as reconnu les recommandations du rapport Durham après les Rébellions.",
  "question:acte-union:multiple-choice-003": "Tu as reconnu que le Canada-Est et le Canada-Ouest ont autant de députés malgré leur différence de population.",
  "question:acte-union:multiple-choice-004": "Tu as repéré la règle qui impose l’anglais dans les documents officiels du Parlement sous l’Union.",
  "question:acte-union:multiple-choice-005": "Tu as reconnu sur la carte les deux anciennes colonies réunies dans la Province du Canada.",
  "question:acte-union:multiple-choice-006": "Tu as relié la répression des Rébellions aux emprisonnements et aux déportations.",
  "question:acte-union:multiple-choice-007": "Tu as reconnu le rôle de lord Sydenham dans la mise en place de l’Union.",
  "question:acte-union:multiple-choice-008": "Tu as reconnu l’ordre des étapes menant à l’adoption de l’Acte d’Union.",
  "question:gouvernement-responsable:multiple-choice-001": "Tu as reconnu les choix d’un ministère qui perd la confiance des députés après 1848.",
  "question:economie-coloniale:multiple-choice-001": "Tu as reconnu l’avantage que les Corn Laws donnent aux céréales des colonies britanniques.",
  "question:economie-coloniale:multiple-choice-002": "Tu as reconnu que le traité de réciprocité élimine les droits de douane sur certains produits naturels.",
  "question:acte-de-l-amerique-du-nord-britannique:map-choice-1867": "Tu as reconnu le territoire du Canada sur une carte de 1867.",
};

// Une réussite complète permet de rappeler le fait. Pour une réponse partielle,
// on ne prend que les observations validées, jamais l’ensemble de la réponse modèle.
const factReminders: Record<string,string> = {
  "question:seconde-guerre-mondiale:entree-en-guerre-1914-1939": "Tu as compris qu’en 1914, le Canada entre automatiquement en guerre, alors qu’en 1939, il prend lui-même cette décision.",
  "question:politique-nationale:document-interpretation-001": "Tu as vu que les tarifs douaniers favorisent les fabricants de l’Est et font payer plus cher les agriculteurs de l’Ouest.",
  "question:premiere-guerre-mondiale:identifier-conscription-1917": "Tu as reconnu qu’en 1917, la conscription rend le service militaire obligatoire pour les hommes visés par la loi.",
  "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931": "Tu as compris qu’en 1931, le Canada obtient son autonomie législative sans pouvoir modifier seul toute sa Constitution.",
};

// Utiliser le texte élève entier pour préserver les deux côtés d’une comparaison
// ou les deux liens d’une explication. Les corrigés longs ont un résumé dédié.
function confirmedFact(id: string) {
  const entry = sectionAExamples[id];
  return factReminders[id] ?? choiceStrengths[id] ?? entry?.strength ?? entry?.example;
}

const shortFocus: Record<string, string[]> = {
  "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931": [
    "Nomme le nouveau pouvoir du Canada en 1931.", "En 1931, le Canada peut-il modifier seul toute sa Constitution ?",
  ],
  "question:premiere-guerre-mondiale:identifier-conscription-1917": ["En 1917, le service militaire reste-t-il volontaire pour tous ?"],
  "question:economie-coloniale:document-interpretation-006": ["Précise pour quels produits les droits de douane disparaissent complètement."],
};

function feedback(question: LearningSessionQuestion, state: Runtime, number: number): Review {
  const entry = sectionAExamples[question.id];
  const target = state.lastAnalysis?.sectionA?.target ?? 0;
  const choice = question.answerOptions?.find(option => option.correct);
  const example = entry?.example ?? (choice && (choice.text || choice.imageAlt || "Choix " + choice.label));
  const focus = shortFocus[question.id]?.[target] ?? entry?.focus?.[target] ?? entry?.focus?.[0] ?? (choice
    ? "Compare le choix retenu avec la bonne réponse et repère ce qui les distingue."
    : question.primaryOperationId === "characterize_period" ? "Vérifie les faits dans chaque case du schéma."
    : question.timelineInteraction ? "Replace les événements dans l’ordre en partant de la date la plus ancienne."
    : "Vérifie les associations en reliant chaque élément à un indice.");
  return { number, focus, example, tip: operationTip(question.primaryOperationId, true) };
}

export function createSectionAReport(questions: readonly LearningSessionQuestion[], states?: readonly Runtime[] | null): SectionAReport | undefined {
  if (questions.some(q => q.format === "development-150")) return;
  return buildReport(questions, states);
}

// Les questions à développement gardent leur bilan propre. Seules les cartes sont communes.
export function dashboardGuidance(questions: readonly LearningSessionQuestion[], states?: readonly Runtime[] | null) {
  const report = buildReport(questions, states);
  return questions.some(q => q.format === "development-150")
    ? { operationAdvice: report?.operations }
    : { sectionA: report };
}

function buildReport(questions: readonly LearningSessionQuestion[], states?: readonly Runtime[] | null): SectionAReport | undefined {
  if (!states?.length || !questions.length) return;
  const prioritiesByStatus = { to_work_on: 3, to_consolidate: 2, mastered: 1 };
  const selected = new Map<string, number>();
  const byId = new Map(questions.map(q => [q.id, q]));
  const operations = new Map<string, Operation>();
  const strengths = new Set<string>();
  const partialCounts: string[] = [];
  const revisionFocus: Record<string, string> = {};
  const priorities: Review[] = [];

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
    const operation: Operation = operations.get(id) ?? { id, label, counts: { mastered: 0, to_consolidate: 0, to_work_on: 0 } };
    const review = feedback(question, state, index + 1);
    // Associer la piste au critère factuel manqué, jamais au rang de la notion dans la liste.
    const assessment = state.lastAnalysis?.sectionA;
    if (status === "to_consolidate") {
      const evidence = revisionEvidence([question.id], [state])[0];
      if (evidence?.guided) for (const code of evidence.codes) {
        revisionFocus[revisionTopic(question.id)?.title ?? precisionLabel(code)] ??= assessment
          ? "Tu as réussi après une relance. Entraîne-toi à retrouver cette réponse sans aide."
          : "Tu as corrigé tes associations au deuxième essai.";
      }
    }
    if (assessment && status === "to_work_on") {
      const detail = shortFocus[question.id]?.[assessment.target] ?? sectionAExamples[question.id]?.focus?.[assessment.target];
      const code = revisionEvidence([question.id], [state])[0]?.codes[0];
      if (code && detail && detail.length <= 128) revisionFocus[revisionTopic(question.id)?.title ?? precisionLabel(code)] = detail;
    }
    // En cas d’égalité, garder la première question travaillée de la séance.
    const card = guidanceCard(id, question.id);
    const text = review.example ?? card?.lines.join(" ").replace(/[[\]]/g, "");
    const priority = prioritiesByStatus[status];
    if (text && priority > (selected.get(id) ?? 0)) {
      operation.sample = { number: review.number, text, card };
      selected.set(id, priority);
      const change = changeExamples[question.id];
      if (id === "changes_and_continuities" && change) operation.sample.change = change;
    }
    operation.counts[status]++;
    operations.set(id, operation);
    const observations = state.lastAnalysis?.observedStrengths?.filter(s =>
      /^Tu (as |relèves |identifies |expliques |montres |distingues |reconnais )/u.test(s)
      && s.length <= 170 && !/[?«»\n]|\b(mais|reste|manque|cependant|pourrais|dois)\b/iu.test(s));
    const confirmed = status!=="to_work_on" && state.lastAnalysis?.confidence!=="low"
      && (!assessment || (!assessment.clarify && assessment.items.every(item=>item.status==="accepted")));
    const fact = confirmed && confirmedFact(question.id);
    if (fact) strengths.add(fact);
    else if (assessment && sectionAExamples[question.id]?.parts) {
      if (assessment.questionId === question.id && !assessment.clarify && state.lastAnalysis?.confidence !== "low") {
        const parts = sectionAExamples[question.id].parts!;
        assessment.items.forEach((item, i) => {
          if (item.status === "accepted" && parts[i]) strengths.add(parts[i]);
        });
      }
    } else if (observations?.length) observations.forEach(text => strengths.add(text.trim()));
    else if (state.lastAnalysis?.sectionA && status === "to_work_on") {
      const parts = state.lastAnalysis.sectionA.items;
      const accepted = parts.filter(item => item.status === "accepted").length;
      if (accepted) partialCounts.push("À la question " + (index + 1) + ", tu as bien expliqué " + accepted + " des " + parts.length + " éléments demandés.");
    }
    if (status === "to_work_on") {
      if (priorities.length < 2) priorities.push(review);
    } else {
      if (status === "to_consolidate" || !practiceTip) practiceTip = operationTip(id, true);
    }
  }
  if (!strengths.size && partialCounts.length) partialCounts.forEach(item=>strengths.add(item));
  return { operations: [...operations.values()], revisionFocus, strengths: [...strengths], priorities,
    tip: priorities[0]?.tip ?? practiceTip, unavailable };
}
