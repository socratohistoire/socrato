import { sectionAGuide } from "../pedagogical-reference/section-a/index.ts";

export const notions = {
  "acte-union": "Acte d’Union",
  "politique-nationale": "Politique nationale",
  "premiere-guerre-mondiale": "Première Guerre mondiale",
} as const;
export type Notion = keyof typeof notions;

// Dans l’ordre des critères du guide. Un même thème peut revenir dans plusieurs
// questions. Les variantes acceptées par le guide restent valides.
const topics: Record<Notion, Record<string, string[]>> = {
  "acte-union": {
    "understand-causes-consequences": ["Résolutions Russell", "Conséquences des Rébellions"],
    "001": ["Revendications des Patriotes", "Résolutions Russell", "Radicalisation des Patriotes"],
    "short-answer-001": ["Province du Canada"],
    "short-answer-002": ["Responsabilité ministérielle"],
    "short-answer-003": ["Population des deux Canadas", "Dettes des deux Canadas", "Partage de la dette"],
    "short-answer-004": ["Position de La Fontaine", "Position de La Fontaine"],
    "short-answer-007": ["Statut du français"],
    "document-interpretation-002": ["Organisation législative"],
    "document-interpretation-003": ["Position de Russell", "Position de La Fontaine"],
    "document-interpretation-004": ["Recommandations de Durham", "Recommandations de Durham"],
    "document-interpretation-005": ["Représentation politique", "Dettes des deux Canadas"],
    "document-interpretation-006": ["Dettes des deux Canadas", "Partage de la dette", "Partage de la dette"],
    "document-interpretation-007": ["Projet d’union", "Position de La Fontaine"],
    "document-interpretation-008": ["Responsabilité ministérielle"],
    "document-interpretation-009": ["Assimilation", "Assimilation"],
    "document-interpretation-010": ["Province du Canada", "Canada-Ouest et Canada-Est"],
    "document-interpretation-011": ["Conséquences de l’Union", "Conséquences de l’Union"],
    "document-interpretation-014": ["Continuités institutionnelles"],
    "document-interpretation-015": ["Avantages économiques de l’Union", "Avantages économiques de l’Union"],
  },
  "politique-nationale": {
    "document-interpretation-001": ["Tarifs douaniers", "Tarifs douaniers"],
    "document-interpretation-002": ["Crise économique de 1873", "Crise économique de 1873"],
    "document-interpretation-003": ["Canadien Pacifique", "Colonisation de l’Ouest", "Marché intérieur"],
    "document-interpretation-004": ["Colonisation de l’Ouest"],
    "document-interpretation-005": ["Objectifs de la Politique nationale", "Objectifs de la Politique nationale"],
    "document-interpretation-006": ["Canadien Pacifique", "Colonisation de l’Ouest", "Marché intérieur"],
    "document-interpretation-007": ["Canadien Pacifique", "Canadien Pacifique"],
    "document-interpretation-008": ["Tarifs douaniers", "Canadien Pacifique", "Marché intérieur"],
    "document-interpretation-009": ["Tarifs douaniers", "Colonisation de l’Ouest"],
  },
  "premiere-guerre-mondiale": {
    "causes-declenchement-1914": ["Course aux armements", "Alliances", "Attentat de Sarajevo"],
    "consequences-conscription-travail-femmes": ["Effets sociaux de la guerre", "Effets sociaux de la guerre"],
    "identifier-conscription-1917": ["Conscription"],
    "consequence-conscription-emeutes-quebec": ["Conscription", "Émeutes de Québec"],
    "pouvoirs-mesures-guerre-1914": ["Loi sur les mesures de guerre", "Loi sur les mesures de guerre"],
    "travail-femmes-usines-effort-guerre": ["Travail des femmes"],
    "contributions-civiles-effort-guerre": ["Effort de guerre", "Effort de guerre"],
    "difficulte-retour-vie-civile": ["Retour à la vie civile", "Retour à la vie civile"],
    "causalite-creation-sdn": ["Pertes humaines", "Préservation de la paix", "Société des Nations"],
  },
};

export function rubric(id: string) {
  const guide = sectionAGuide(id);
  const [, notion, key] = id.split(":") as [string, Notion, string];
  const labels = topics[notion]?.[key];
  if (!guide || !Array.isArray(labels) || labels.length !== guide.length) return;
  return { notion, parts: guide.map(([criterion,, hint], i) => ({ topic: labels[i], criterion, hint })) };
}
