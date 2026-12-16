import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const sources = [
  { id: "chronology-ww1-boers", kind: "government", title: "Guerre d’Afrique du Sud (1899–1902)", publisher: "Anciens Combattants Canada", url: "https://veterans.gc.ca/fr/commemoration/histoire-militaire/guerre-dafrique-du-sud", locator: "Présentation de la guerre d’Afrique du Sud : dates 1899–1902.", verificationStatus: "verified" },
  { id: "chronology-ww1-westminster", kind: "government", title: "Anniversaire du Statut de Westminster", publisher: "Patrimoine canadien", url: "https://www.canada.ca/fr/patrimoine-canadien/services/journees-importantes-commemoratives/anniversaire-statut-westminster.html", locator: "Adoption du Statut de Westminster en 1931.", verificationStatus: "verified" },
  { id: "chronology-ww1-vote", kind: "government", title: "Histoire du droit de vote et d’éligibilité des femmes au Québec", publisher: "Élections Québec", url: "https://www.electionsquebec.qc.ca/comprendre/comprendre-le-vote/histoire-du-droit-de-vote-et-deligibilite-des-femmes-au-Quebec/", locator: "Loi sanctionnée le 25 avril 1940 accordant le droit de vote et d’éligibilité aux femmes au Québec.", verificationStatus: "verified" },
  { id: "chronology-ww1-regulation17", kind: "government", title: "Règlement 17 de 1912, reproduit aux Débats de la Chambre des communes", publisher: "Chambre des communes; transcription LiPaD", url: "https://www.lipad.ca/full/1916/05/10/5/", locator: "Débats du 10 mai 1916, reproduction du Règlement 17 dans sa version de 1912.", verificationStatus: "verified" },
] as const satisfies readonly ReferenceSource[];

export const CHRONOLOGY_FIRST_WORLD_WAR_QUESTION = {
  schemaVersion: 1,
  id: "question:transversal:chronology-first-world-war",
  scope: "transversal",
  knowledgeHeadingId: "premiere-guerre-mondiale",
  relatedKnowledgeHeadingIds: ["premiere-guerre-mondiale", "statut-du-canada-dans-l-empire-britannique", "politique-interieure-canadienne", "luttes-des-femmes"],
  referenceCardId: "reference-card:premiere-guerre-mondiale",
  historicalRecordId: "historical-record:premiere-guerre-mondiale",
  status: "ready-for-review",
  format: "interactive-association",
  prompt: "Détermine si les événements suivants se produisent avant ou après la Première Guerre mondiale.",
  instruction: "Place chaque événement dans la bonne colonne, puis vérifie ton classement.",
  expectedAnswer: "Avant la Première Guerre mondiale (1914–1918) : guerre des Boers (1899–1902) et adoption du Règlement 17 (1912). Après : adoption du Statut de Westminster (1931) et obtention du droit de vote des femmes aux élections provinciales du Québec (1940). Le droit de vote provincial au Québec ne doit pas être confondu avec le droit de vote fédéral accordé à de nombreuses femmes en 1918.",
  historicalDocumentIds: [],
  commonErrors: ["Confondre le droit de vote provincial au Québec et le droit de vote fédéral.", "Confondre la guerre des Boers et la Première Guerre mondiale.", "Placer le Règlement 17 après la Première Guerre mondiale."],
  distractors: [],
  operationId: "time_and_space",
  sourceIds: sources.map(source => source.id),
  sourceCatalog: sources,
  rationale: "Question transversale de la période 1896–1945 : situer quatre événements par rapport à la Première Guerre mondiale. Correction automatique sans IA.",
  associationInteraction: {
    chronologicalAnchor: { year: "1914–1918", label: "Première Guerre mondiale" },
    items: [
      { id: "quebec-vote", label: "Droit de vote des femmes au Québec (élections provinciales)" },
      { id: "boers", label: "Guerre des Boers" },
      { id: "westminster", label: "Adoption du Statut de Westminster" },
      { id: "regulation-17", label: "Adoption du Règlement 17" },
    ],
    targets: [],
    categories: [
      { id: "before", label: "Avant la guerre", articleLabel: "Avant 1914", description: "", correctItemIds: ["boers", "regulation-17"] },
      { id: "after", label: "Après la guerre", articleLabel: "Après 1918", description: "", correctItemIds: ["westminster", "quebec-vote"] },
    ],
    correction: "Avant : guerre des Boers (1899–1902); Règlement 17 (1912). Après : Statut de Westminster (1931); droit de vote des femmes au Québec (1940).",
  },
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
