import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";

const knowledgeHeadingId = "statut-du-canada-dans-l-empire-britannique";
const operationId = "differences_and_similarities";
const sources = [
  {
    "id": "source:empire-borden-resolution-navale-1910",
    "kind": "museum-or-archive",
    "title": "Résolution sur le projet de loi du Service naval, reproduite dans The Canadian Annual Review of Public Affairs, 1910",
    "creator": "Robert Laird Borden; reproduction par J. Castell Hopkins",
    "publisher": "The Annual Review Publishing Company, Toronto; exemplaire numérisé reproduit par Electric Canadian",
    "publicationYear": 1910,
    "url": "https://electriccanadian.com/history/annual/canadianannualre0000unse_1910.pdf",
    "locator": "Chapitre Discussion of the Naval Service Bill in Parliament, p. 153–154 (pages 154–155 du PDF). Résolution proposée par Borden lors du débat sur la deuxième lecture, le 3 février 1910. Texte de la résolution reproduit en retrait, distinct des commentaires de Hopkins : propositions 1, 2, 3 et 5. Quatre phrases traduites et simplifiées; […] signale l’omission de la proposition 4 sur la consultation de la population. Les formulations sur le retrait des forces navales en temps de guerre, l’unité d’organisation et d’action, l’absence d’aide immédiate et le financement de deux Dreadnoughts sont conservées. Il s’agit du texte d’une proposition politique contemporaine, non d’une description neutre de la loi ni du projet de trois cuirassés de 1912.",
    "rightsNote": "Texte historique de 1910 : Borden est décédé en 1937 et J. Castell Hopkins en 1923; œuvre originale du domaine public au Canada. Seul le texte original est traduit et adapté, sans réutilisation d’une adaptation pédagogique contemporaine.",
    "verificationStatus": "verified"
  },
  {
    "id": "source:empire-bourassa-loi-navale-1910",
    "kind": "museum-or-archive",
    "title": "Le Projet de loi navale : sa nature, ses conséquences",
    "creator": "Henri Bourassa",
    "publisher": "Bureau du Devoir, Montréal, 1910; exemplaire Queen’s University numérisé dans Internet Archive",
    "publicationYear": 1910,
    "url": "https://archive.org/details/leprojetdeloinav00bour",
    "locator": "Discours prononcé au Monument National le 20 janvier 1910. Pages 8–9 de la brochure (pages 12–13 du PDF leprojetdeloinav00bour.pdf). P. 8, section Pas de marine canadienne — Deux escadres anglaises : première longue phrase répartie en trois phrases adaptées en français actuel; escadres devient groupes de navires et amirauté devient marine britannique. P. 9, question Que devient alors notre marine canadienne, sous l’autorité du gouvernement canadien, pour la défense du Canada? […] indique les passages intermédiaires omis. La formulation conditionnelle rend explicite qu’il s’agit de l’interprétation critique et des craintes de Bourassa au sujet du projet, non du texte de la loi. Numérisation originale consultée et pages contrôlées visuellement; aucun extrait ni adaptation du RÉCIT réutilisé.",
    "rightsNote": "Brochure originale publiée en 1910, Henri Bourassa décédé en 1952 : œuvre du domaine public au Canada. Texte adapté directement depuis la numérisation de l’original, sans document du RÉCIT ni photographie sous droits.",
    "verificationStatus": "verified"
  },
  {
    "id": "source:empire-service-naval-contexte",
    "kind": "government",
    "title": "Toward a Canadian Naval Service (1867–1914)",
    "creator": "Défense nationale / Marine royale canadienne",
    "publisher": "Gouvernement du Canada",
    "url": "https://www.canada.ca/en/navy/services/history/naval-service-1910-2010/toward.html",
    "locator": "Source secondaire de vérification : création du service naval le 4 mai 1910, opposition de Borden, demande d’aide immédiate à l’Amirauté, refus du contrôle canadien distinct en temps de guerre, opposition nationaliste à la politique navale de Laurier. La mise sous contrôle britannique exige l’accord explicite du gouvernement canadien. Le projet de 35 millions et de trois cuirassés date de décembre 1912, non de la loi de 1910. Cette source n’est pas un des documents de l’élève.",
    "verificationStatus": "verified"
  }
] as const satisfies readonly ReferenceSource[];

export const NAVAL_SERVICE_DISAGREEMENTS_1910_DOCUMENTS: LearningSessionDocument[] = [
  {
    historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
    id: "EMPIRE-BORDEN-MARINE-1910",
    title: "Une aide plus directe à la marine britannique",
    typeLabel: "Résolution de Robert Laird Borden",
    dateLabel: "3 février 1910",
    authorLabel: "Robert Laird Borden, chef de l’opposition conservatrice",
    sourceLabel: sources[0].locator, sourceUrls: [sources[0].url], rightsLabel: sources[0].rightsNote,
    content: { kind: "historical_excerpt", adapted: true, excerpt: "Le projet permet au gouvernement de retenir les forces navales canadiennes lorsque l’Empire est en guerre : c’est dangereux. Sans une organisation et une action communes, aucune défense efficace de l’Empire n’est possible. Les dépenses prévues ne fourniront pourtant aucune aide immédiate ou efficace à l’Empire. […] Le Canada devrait plutôt donner sans délai aux autorités britanniques l’argent nécessaire pour acheter ou construire deux grands cuirassés de type Dreadnought." },
  },
  {
    historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId],
    id: "EMPIRE-BOURASSA-MARINE-1910",
    title: "La défense du Canada ou les guerres de l’Empire?",
    typeLabel: "Discours d’Henri Bourassa",
    dateLabel: "20 janvier 1910",
    authorLabel: "Henri Bourassa, journaliste et nationaliste canadien-français",
    sourceLabel: sources[1].locator, sourceUrls: [sources[1].url], rightsLabel: sources[1].rightsNote,
    content: { kind: "historical_excerpt", adapted: true, excerpt: "Au lieu d’une marine canadienne destinée à défendre le Canada sous l’autorité de son gouvernement, on nous propose deux groupes de navires. Ceux-ci seraient organisés et payés par les Canadiens. En cas de guerre, ils seraient placés sous l’autorité de la marine britannique pour participer aux guerres de l’Angleterre. […] Que devient alors notre marine canadienne, sous l’autorité du gouvernement canadien, pour la défense du Canada?" },
  },
];

export const NAVAL_SERVICE_DISAGREEMENTS_1910_QUESTION = {
  schemaVersion: 1,
  id: "question:statut-du-canada-dans-l-empire-britannique:marine-canadienne-desaccords-1910",
  scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`, historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review", format: "document-interpretation",
  prompt: "Compare les positions des impérialistes et des nationalistes canadiens-français concernant la création d’une marine canadienne en 1910.",
  instruction: "Fais ressortir la différence entre les deux positions.",
  expectedAnswer: "Les impérialistes veulent une contribution plus directe et plus efficace à la défense de l’Empire : Borden juge la flotte proposée insuffisante, critique la possibilité de retenir les navires canadiens lors d’une guerre et propose de financer des cuirassés britanniques. Les nationalistes canadiens-français comme Bourassa craignent au contraire que la marine soit mise au service du Royaume-Uni et entraîne le Canada dans des guerres qui ne concernent pas ses intérêts, aux dépens de son autonomie. Le même projet est donc critiqué parce qu’il ne soutient pas assez l’Empire selon les uns et risque de trop y engager le Canada selon les autres. Correction indulgente : une ou deux phrases simples suffisent si les deux positions sont identifiables et que leur différence est claire. Exemple suffisant : Les impérialistes veulent aider davantage la marine britannique, tandis que les nationalistes craignent d’être entraînés dans les guerres du Royaume-Uni. Accepter aussi aider l’Empire contre préserver l’autonomie du Canada si le contexte naval ou militaire est clair. Ne pas exiger les noms, les dates, le nombre de navires, le terme Dreadnought, une citation ou des preuves distinctes. Tolérer les fautes de langue. Si une seule position est expliquée, la reconnaître et demander seulement de préciser la position de l’autre groupe. Attention historique : Bourassa exprime une crainte et une interprétation polémique; la loi ne remet pas automatiquement tous les navires sous commandement britannique sans décision canadienne. Le gouvernement canadien conserve la décision de les mettre à disposition britannique. Ne pas transformer cette crainte en mécanisme automatique de la loi. Ne pas dire que tous les impérialistes soutiennent nécessairement le projet de Laurier ni que tous les nationalistes rejettent toute défense du Canada. Ne pas confondre les deux cuirassés proposés en 1910 avec les trois cuirassés du projet de Borden de 1912. Éviter de supposer qu’une position est partagée par tous les anglophones ou tous les francophones. Question courte de section A, sans ARP ni exigence de 150 mots.",
  historicalDocumentIds: NAVAL_SERVICE_DISAGREEMENTS_1910_DOCUMENTS.map(({ id }) => id),
  commonErrors: ["Présenter seulement une des deux positions sans les comparer.", "Dire que les deux groupes refusent le projet pour la même raison.", "Prétendre que la loi de 1910 impose automatiquement la participation navale à toutes les guerres britanniques.", "Confondre la création de la marine en 1910 et le projet des trois cuirassés de 1912."],
  distractors: [], operationId, sourceIds: sources.map(({ id }) => id), sourceCatalog: sources,
  rationale: "Section A, période 1896–1945, précision Création de la marine canadienne dans la notion Statut du Canada dans l’Empire britannique. Deux textes primaires de 1910, chacun adapté en quatre phrases directement depuis une numérisation d’époque : résolution de Borden reproduite par Hopkins, et brochure originale de Bourassa. Aucun document du RÉCIT. L’élève compare les points de vue en faisant ressortir la différence entre les rôles assignés à la flotte et à la participation aux guerres de l’Empire. Opération : dégager des différences et des similitudes; une différence suffit pour cette consigne, sans exiger une similitude supplémentaire. La correction distingue critique impérialiste de l’insuffisance du projet, crainte nationaliste d’engagement et dispositions réelles de la loi. Références, coupures et droits sont documentés.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
