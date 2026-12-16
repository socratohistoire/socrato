import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "statut-du-canada-dans-l-empire-britannique";
const operationId = "changes_and_continuities";
const sources = [
  {
    id: "source:empire-westminster-citizen-1931", kind: "museum-or-archive",
    title: "Westminster Statute Given Royal Assent", creator: "Associated Press",
    publisher: "The Ottawa Evening Citizen; numérisation Google News Archive", publicationYear: 1931,
    url: "https://news.google.com/newspapers?nid=QBJtjoHflPwC&dat=19311211&printsec=frontpage&hl=fr",
    locator: "11 décembre 1931, p. 1, deuxième colonne : brève Westminster Statute Given Royal Assent, Associated Press Despatch, Londres. Deuxième paragraphe complet, de The Statute of Westminster creates a status of equality à without reference to the political policy of the United Kingdom. Phrase originale traduite et divisée en trois phrases. [dont le Canada] est un ajout éditorial : la brève ne nomme pas le Canada, mais parle de tous les dominions britanniques. La suite traite d’une loi horticole et est omise. Original vérifié visuellement dans la numérisation; aucun document du RÉCIT.",
    rightsNote: "Dépêche non signée individuellement de 1931. Court passage historique traduit directement depuis l’original; aucun fac-similé ni habillage de l’archive réutilisé. Ajout éditorial entre crochets.",
    verificationStatus: "verified",
  },
  {
    id: "source:empire-westminster-loi-1931", kind: "government",
    title: "Statute of Westminster 1931", creator: "Parlement du Royaume-Uni",
    publisher: "The National Archives, legislation.gov.uk", publicationYear: 1931,
    url: "https://www.legislation.gov.uk/ukpga/Geo5/22-23/4/enacted",
    locator: "Version originale sanctionnée le 11 décembre 1931, articles 2(1), 2(2), 4 et 7(1). Quatre phrases sélectionnées, traduites et adaptées : fin de l’application de la Colonial Laws Validity Act, validité des lois malgré une incompatibilité avec la législation britannique, demande et consentement, réserve constitutionnelle. […] signale les coupures. [dont le Canada] explicite le dominion défini à l’article 1. La réserve des Lois de 1867 à 1930 sur l’Amérique du Nord britannique est une disposition historique, non une description du droit actuel.",
    rightsNote: "Texte législatif britannique de 1931, dispositions historiques traduites et adaptées avec attribution. Aucun document du RÉCIT.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];

const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const WESTMINSTER_AUTONOMY_1931_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags, id: "EMPIRE-WESTMINSTER-CITIZEN-1931", title: "Le Statut de Westminster dans la presse",
    typeLabel: "Article de l’Ottawa Evening Citizen", dateLabel: "11 décembre 1931", authorLabel: "Associated Press",
    sourceLabel: sources[0].locator, sourceUrls: [sources[0].url], rightsLabel: sources[0].rightsNote,
    content: { kind: "historical_excerpt", adapted: true, excerpt: "Le Statut de Westminster établit un statut d’égalité entre la Grande-Bretagne et tous les dominions britanniques [dont le Canada]. Il donne à ces derniers le plein pouvoir d’adopter des lois, que celles-ci plaisent ou non au gouvernement britannique. Il leur permet également de conduire leurs propres affaires extérieures sans se conformer à la politique du Royaume-Uni." },
  },
  {
    ...tags, id: "EMPIRE-WESTMINSTER-LOI-1931", title: "Les nouveaux pouvoirs législatifs",
    typeLabel: "Statut de Westminster — articles 2, 4 et 7", dateLabel: "11 décembre 1931", authorLabel: "Parlement du Royaume-Uni",
    sourceLabel: sources[1].locator, sourceUrls: [sources[1].url], rightsLabel: sources[1].rightsNote,
    content: { kind: "historical_excerpt", adapted: true, excerpt: "La Loi de 1865 sur la validité des lois coloniales ne s’applique plus aux nouvelles lois adoptées par le Parlement d’un dominion [dont le Canada]. Une nouvelle loi de ce Parlement ne peut plus être déclarée invalide parce qu’elle est contraire à une loi britannique. […] Une nouvelle loi du Parlement britannique ne peut s’appliquer à un dominion sans sa demande et son consentement. […] Le présent Statut ne permet toutefois pas d’abroger ou de modifier les Lois de 1867 à 1930 sur l’Amérique du Nord britannique." },
  },
];

export const WESTMINSTER_AUTONOMY_1931_QUESTION = {
  schemaVersion: 1, id: "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931",
  scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`, historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review", format: "document-interpretation",
  prompt: "Détermine un changement et une continuité dans les pouvoirs du Parlement canadien à la suite de l’adoption du Statut de Westminster en 1931.",
  instruction: "Indique ce que le Parlement peut désormais faire et ce qu’il ne peut toujours pas faire seul.",
  expectedAnswer: "Le Parlement canadien peut désormais adopter des lois qui restent valides même si elles contredisent une loi britannique. Il ne peut toujours pas modifier seul l’ensemble de la Constitution canadienne. Pour le changement, accepter aussi que les nouvelles lois britanniques ne s’appliquent au Canada qu’à sa demande et avec son accord. Pour la continuité, accepter que le Parlement britannique doive encore intervenir pour certaines modifications constitutionnelles. Une courte phrase qui présente les deux idées suffit. Une seule idée juste donne une réponse partielle. Reconnaître cette idée et demander uniquement l’autre, sans exiger de citation, de numéro d’article ou de formulation juridique.",
  historicalDocumentIds: WESTMINSTER_AUTONOMY_1931_DOCUMENTS.map(({ id }) => id),
  commonErrors: ["Donner seulement le changement ou seulement la continuité.", "Parler de liberté sans préciser le pouvoir législatif.", "Affirmer que le Parlement canadien ne pouvait voter aucune loi avant 1931.", "Confondre autonomie législative et pouvoir de modifier seul toute la Constitution.", "Donner le maintien de la monarchie sans préciser la limite aux pouvoirs du Parlement."],
  distractors: [], operationId, sourceIds: sources.map(({ id }) => id), sourceCatalog: sources,
  rationale: "Section A, période 1896–1945, notion Statut du Canada dans l’Empire britannique, précision Statut de Westminster. Une dépêche du Citizen vérifiée dans la numérisation expose l’égalité et l’autonomie; un extrait du Statut précise les nouveaux pouvoirs et la réserve constitutionnelle. L’ajout [dont le Canada] est éditorial. Aucun document du RÉCIT. Le journal présente le gain d’autonomie législative. Le texte de loi permet aussi de repérer la limite constitutionnelle qui demeure. Textes adaptés au secondaire 4; correction indulgente.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
