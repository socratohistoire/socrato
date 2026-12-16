import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "politique-interieure-canadienne";
const operationId = "causes_and_consequences";
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };

const expenditure = {
  id: "document-source:PIC-DEPENSES-GUERRE-1919",
  kind: "government",
  title: "Budget Speech, Cost of the War",
  creator: "Ministère des Finances du Canada",
  publisher: "Imprimeur du Roi, Ottawa",
  publicationYear: 1919,
  url: "https://publications.gc.ca/collections/collection_2016/fin/F1-23-1-1919-eng.pdf#page=6",
  locator: "Budget fédéral du 5 juin 1919, p. 6, rubrique « Cost of the War ». Trois premiers exercices financiers, clos le 31 mars. Montants arrondis au dixième de million de dollars.",
  rightsNote: "Données du gouvernement du Canada publiées en 1919, domaine public au Canada. Tableau adapté par Socrato.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

const budget = {
  id: "document-source:PIC-MACLEAN-1918",
  kind: "government",
  title: "Budget Speech, Taxation",
  creator: "A. K. Maclean, ministre des Finances par intérim",
  publisher: "Imprimeur du Roi, Ottawa",
  publicationYear: 1918,
  url: "https://publications.gc.ca/collections/collection_2016/fin/F1-23-1-1918-eng.pdf#page=17",
  locator: "A. K. Maclean, discours du budget à la Chambre des communes, 30 avril 1918, p. 17, début de la rubrique « Taxation ». Traduction adaptée.",
  rightsNote: "Discours parlementaire publié en 1918, domaine public au Canada. Traduction et adaptation de Socrato.",
  verificationStatus: "verified",
} as const satisfies ReferenceSource;

export const INCOME_TAX_CAUSE_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags,
    id: "PIC-DEPENSES-GUERRE-1919",
    title: "Les dépenses de guerre du Canada",
    typeLabel: "Tableau statistique",
    dateLabel: "1914–1917",
    authorLabel: expenditure.creator,
    sourceLabel: expenditure.locator,
    sourceUrls: [expenditure.url],
    rightsLabel: expenditure.rightsNote,
    content: {
      kind: "comparison_table",
      caption: "Dépenses de guerre du Canada",
      headers: ["Exercice financier", "Dépenses (millions de $)"],
      rows: [
        { label: "1914–1915", value: "60,8" },
        { label: "1915–1916", value: "166,2" },
        { label: "1916–1917", value: "306,5" },
      ],
    },
  },
  {
    ...tags,
    id: "PIC-MACLEAN-1918",
    title: "La question des impôts à la Chambre des communes",
    typeLabel: "Discours budgétaire — extrait traduit et adapté",
    dateLabel: "30 avril 1918",
    authorLabel: budget.creator,
    sourceLabel: budget.locator,
    sourceUrls: [budget.url],
    rightsLabel: budget.rightsNote,
    content: {
      kind: "historical_excerpt",
      adapted: true,
      excerpt: "Le gouvernement doit percevoir auprès de la population les sommes nécessaires pour couvrir ses dépenses habituelles et, au besoin, davantage. Quelle part des dépenses de guerre faut-il payer avec les impôts de l’année? Je crois qu’on pourra toujours en débattre. La réponse dépend de la durée de la guerre, du montant des dépenses, de la population du pays et de ses ressources.",
    },
  },
];

export const INCOME_TAX_CAUSE_QUESTION = {
  schemaVersion: 1,
  id: "question:politique-interieure-canadienne:impot-revenu-cause-1917",
  scope: "notional",
  knowledgeHeadingId,
  relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`,
  historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review",
  format: "document-interpretation",
  prompt: "Pourquoi le gouvernement fédéral instaure-t-il un impôt sur le revenu en 1917?",
  instruction: "Explique une raison de cette décision.",
  expectedAnswer: "La Première Guerre mondiale coûte de plus en plus cher au Canada. Le gouvernement fédéral instaure l’impôt sur le revenu pour obtenir des revenus supplémentaires et payer une partie des dépenses de guerre. Accepter une phrase comme « Ottawa a besoin de plus d’argent pour financer la guerre » ou « pour couvrir les coûts croissants de l’effort de guerre ». Aucun calcul, montant, taux ni nom propre n’est exigé. « Pour financer l’effort de guerre » suffit. Enrichir la rétroaction avec la hausse des dépenses sans l’imposer comme deuxième élément. « À cause de la guerre » seul laisse le lien financier à préciser. Le tableau montre des dépenses annuelles, et non des recettes fiscales ou le montant de la dette. Le discours de 1918 éclaire le débat sur le financement. Il ne constitue pas l’annonce de 1917. Les emprunts et les autres recettes continuent de contribuer au financement.",
  historicalDocumentIds: INCOME_TAX_CAUSE_DOCUMENTS.map(doc => doc.id),
  commonErrors: [
    "Nommer le nouvel impôt ou donner son taux sans expliquer le besoin de financement.",
    "Lire les dépenses du tableau comme des recettes tirées de l’impôt.",
    "Affirmer que cet impôt finance à lui seul la guerre ou remplace les droits de douane.",
    "Confondre la date de la mesure avec celle du discours ou de la publication du tableau.",
  ],
  distractors: [],
  operationId,
  sourceIds: [expenditure.id, budget.id],
  sourceCatalog: [expenditure, budget],
  rationale: "Section A, pouvoirs fiscaux. Les trois exercices se terminent avant la décision de 1917. L’élève rapproche l’évolution des dépenses et le rôle des impôts évoqué par Maclean en 1918 pour expliquer le besoin de revenus. Le premier exercice ne comprend qu’une partie de l’année en guerre. Aucune extrapolation mensuelle ni comparaison à durée égale n’est requise.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
