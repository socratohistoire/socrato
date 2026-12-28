import { INTELLECTUAL_OPERATIONS } from "../pedagogical-reference/intellectual-operations.ts";
import { guidanceCard } from "../student-dashboard/guidance-bank.ts";
import { individualQuestions } from "./individual.ts";
import type { ActivityCreatorCatalog } from "./types.ts";

// Exemples autonomes, compréhensibles sans les documents de la question d’origine.
// Un troisième exemple permet d’écarter la question de réinvestissement.
type Example = [id: string, title: string, roles?: string[]];
const examples: Record<string, Example[]> = {
  time_and_space: [
    ["transversal:chronology-first-world-war", "La Première Guerre mondiale comme repère"],
    ["transversal:chronology-1867", "La fédération canadienne comme repère"],
    ["gouvernement-responsable:timeline-001", "L’évolution politique du Canada-Uni"],
  ],
  establish_facts: [
    ["acte-union:multiple-choice-002", "Les recommandations de Durham"],
    ["role-des-femmes:short-answer-004", "Le travail des femmes"],
    ["economie-coloniale:multiple-choice-001", "Les Corn Laws"],
  ],
  differences_and_similarities: [
    ["seconde-guerre-mondiale:entree-en-guerre-1914-1939", "L’entrée en guerre du Canada", ["En 1914", "En 1939"]],
    ["politique-interieure-canadienne:reglement-17-positions", "Le Règlement 17", ["Gouvernement ontarien", "Défenseurs du français"]],
    ["acte-union:document-interpretation-004", "Les recommandations de Durham"],
  ],
  causes_and_consequences: [
    ["premiere-guerre-mondiale:difficulte-retour-vie-civile", "Le retour des soldats à la vie civile"],
    ["gouvernement-responsable:short-answer-001", "L’alliance de La Fontaine et Baldwin"],
    ["statut-du-canada-dans-l-empire-britannique:imperialistes-soutien-guerres", "Les impérialistes et la guerre"],
  ],
  changes_and_continuities: [
    ["statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931", "Le Statut de Westminster"],
    ["acte-union:document-interpretation-002", "Le Parlement du Canada-Uni"],
    ["premiere-guerre-mondiale:travail-femmes-usines-effort-guerre", "Le travail des femmes dans les usines"],
  ],
  relationships_between_facts: [
    ["industrie-forestiere:villes-americaines-bois-sciage", "La croissance des villes américaines et les scieries du Québec", ["Population", "Besoins en logements", "Effet au Québec"]],
    ["relations-federales-provinciales:document-interpretation-021", "Les revenus des gouvernements", ["Revenus fédéraux", "Revenus provinciaux", "Lien de dépendance"]],
    ["acte-de-l-amerique-du-nord-britannique:short-answer-001", "Les colonies qui restent à l’écart en 1867", ["Participation", "Décisions", "Résultat"]],
  ],
  causal_connections: [
    ["premiere-guerre-mondiale:causalite-creation-sdn", "La création de la Société des Nations"],
    ["politique-nationale:document-interpretation-003", "Le chemin de fer et le marché canadien"],
    ["acte-union:001", "Les revendications des Patriotes"],
  ],
};

export function guidancePlan(operationId: string, questionId: string) {
  const op = INTELLECTUAL_OPERATIONS.find(o => o.id === operationId);
  if (!op) return;
  const cards = examples[op.id]?.flatMap(([id, title, roles]) => {
    if ("question:" + id === questionId) return [];
    const card = guidanceCard(op.id, "question:" + id);
    if (!card || card.lines.length !== (roles ?? card.labels).length) return [];
    return [{ title, card: { ...card, labels: roles ?? card.labels } }];
  });
  if (!cards || cards.length < 2) return;
  return { operationId, label: op.officialLabel, model: cards[0], practice: cards[1] };
}

export type GuidancePlan = NonNullable<ReturnType<typeof guidancePlan>>;

export function guidanceOptions(catalog: ActivityCreatorCatalog) {
  const operations = new Map(catalog.questions.map(q => [q.id, q.operationId]));
  return individualQuestions(catalog).flatMap(q => {
    const operationId = operations.get(q.id);
    if (q.section !== "A" || !operationId) return [];
    const plan = guidancePlan(operationId, q.id);
    if (!plan) return [];
    return [{ id:q.id, operationId, notion:q.notion, notionId:q.notionId, period:q.periodId,
      prompt:q.prompt, model:plan.model.title, practice:plan.practice.title }];
  });
}
export type GuidanceOption = ReturnType<typeof guidanceOptions>[number];
export function isGuidance(id: string) {
  return /^activity-(group|personal)-guidance-/.test(id);
}
