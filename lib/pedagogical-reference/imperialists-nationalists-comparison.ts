import type { LearningSessionDocument } from "../student-learning-session/types.ts";
import type { ApprovedQuestion, ReferenceSource } from "./types.ts";
const knowledgeHeadingId = "statut-du-canada-dans-l-empire-britannique";
const operationId = "differences_and_similarities";
const sources = [
  {
    id: "source:empire-denison-1909", kind: "museum-or-archive",
    title: "The Struggle for Imperial Unity: Recollections & Experiences",
    creator: "George T. Denison, président de la British Empire League in Canada",
    publisher: "Macmillan, 1909; exemplaire de l’Université de Toronto numérisé dans Internet Archive", publicationYear: 1909,
    url: "https://archive.org/details/struggleforimper00deniuoft/page/262/mode/1up",
    locator: "Édition originale de 1909, exemplaire de l’Université de Toronto. Chapitre XXIII, p. 262 : intervention de George T. Denison au Canadian Military Institute, le 30 septembre 1899, rapportée par le Globe du 2 octobre 1899 et reproduite dans son livre de 1909. Quatre phrases traduites et adaptées : deux questions directement citées (Is it right […] protection? Is it fair […] assistance?), puis la résolution proposée par Denison sur le devoir de défense commune et l’envoi d’un contingent en Afrique du Sud. […] marque les développements intermédiaires omis. La longue résolution est divisée en deux phrases et reformulée au présent; contingent of Canadian militia devient groupe de soldats canadiens. Ce texte précède le déclenchement de la guerre des Boers et exprime un point de vue impérialiste.",
    rightsNote: "Livre publié en 1909, auteur décédé en 1925 : domaine public au Canada. Extrait traduit et adapté, non reproduction de l’édition numérique complète.",
    verificationStatus: "verified",
  },
  {
    id: "source:empire-bourassa-1903", kind: "museum-or-archive",
    title: "Les Canadiens-Français et l’Empire britannique",
    creator: "Henri Bourassa", publisher: "Imprimerie S.-A. Demers, Québec; exemplaire de Bibliothèque et Archives Canada", publicationYear: 1903,
    url: "https://collectionscanada.ca/obj/023012/f2/nlc013036-full.pdf",
    locator: "P. 35 de la brochure (page 34 du PDF) : critique de la contribution à la guerre d’Afrique et distinction entre les conflits impériaux et la défense du Canada. Quatre phrases sélectionnées et adaptées en français actuel : On nous a fait payer notre part des frais de cette expédition; Sans doute, notre contribution a été légère […] notre intérêt dans le conflit était nul; De plus, nous n’avions aucun contrôle […] les conditions de la paix; Nous sommes prêts aujourd’hui […] à faire face aux attaques qui peuvent menacer notre territoire. […] signale l’omission entre les deux paragraphes. La guerre d’Afrique est explicitée par guerre en Afrique du Sud. Brochure publiée en français en 1903.",
    rightsNote: "Brochure de 1903, auteur décédé en 1952 : domaine public au Canada. Extrait abrégé et adapté; numérisation de Bibliothèque et Archives Canada.",
    verificationStatus: "verified",
  },
] as const satisfies readonly ReferenceSource[];
const tags = { historicalKnowledgeIds: [knowledgeHeadingId], intellectualOperationIds: [operationId] };
export const IMPERIALISTS_NATIONALISTS_COMPARISON_DOCUMENTS: LearningSessionDocument[] = [
  {
    ...tags, id: "EMPIRE-DENISON-LIENS-1909", title: "Envoyer des soldats pour soutenir l’Empire",
    typeLabel: "Intervention de George T. Denison", dateLabel: "30 septembre 1899 · reproduite en 1909",
    authorLabel: sources[0].creator, sourceLabel: sources[0].locator, sourceUrls: [sources[0].url], rightsLabel: sources[0].rightsNote,
    content: { kind: "historical_excerpt", adapted: true, excerpt: "Est-il juste que nous comptions toujours sur le gouvernement britannique et sa flotte pour nous protéger? Est-il équitable que nous ne leur apportions aucune aide suffisante? […] Toutes les possessions britanniques ont le devoir de montrer qu’elles sont prêtes à contribuer à la défense commune en cas de besoin. Comme une guerre menace d’éclater en Afrique du Sud, le gouvernement du Canada devrait rapidement offrir un groupe de soldats canadiens pour soutenir les intérêts de notre Empire dans ce pays." },
  },
  {
    ...tags, id: "EMPIRE-BOURASSA-LIENS-1903", title: "Distinguer la défense du Canada des guerres de l’Empire",
    typeLabel: "Texte d’Henri Bourassa", dateLabel: "1903",
    authorLabel: sources[1].creator, sourceLabel: sources[1].locator, sourceUrls: [sources[1].url], rightsLabel: sources[1].rightsNote,
    content: { kind: "historical_excerpt", adapted: true, excerpt: "On nous a fait payer une partie des frais de la guerre en Afrique du Sud. Notre contribution était faible comparée à celle du Royaume-Uni, mais elle était lourde puisque le Canada n’avait aucun intérêt dans ce conflit. De plus, nous n’avions aucun contrôle sur les décisions qui avaient provoqué la guerre ni sur celles qui avaient fixé les conditions de la paix. […] Nous sommes prêts, comme nous l’avons toujours été, à maintenir une force militaire pour préserver la paix intérieure et défendre notre territoire contre les attaques." },
  },
];
export const IMPERIALISTS_NATIONALISTS_COMPARISON_QUESTION = {
  schemaVersion: 1, id: "question:statut-du-canada-dans-l-empire-britannique:positions-imperialistes-nationalistes",
  scope: "notional", knowledgeHeadingId, relatedKnowledgeHeadingIds: [knowledgeHeadingId],
  referenceCardId: `reference-card:${knowledgeHeadingId}`, historicalRecordId: `historical-record:${knowledgeHeadingId}`,
  status: "ready-for-review", format: "document-interpretation",
  prompt: "Compare les positions des impérialistes et des nationalistes canadiens-français concernant la participation du Canada aux guerres du Royaume-Uni.",
  instruction: "Fais ressortir la différence entre les deux positions.",
  expectedAnswer: "Les impérialistes, représentés par Denison, appuient l’envoi de soldats canadiens pour soutenir le Royaume-Uni et l’Empire britannique dans leurs guerres. Denison estime que le Canada doit contribuer à la défense commune puisqu’il bénéficie de la protection britannique. Les nationalistes canadiens-français, représentés par Bourassa, s’opposent à la participation aux guerres impériales qui ne servent pas les intérêts du Canada : elles imposent des coûts et des sacrifices sans contrôle canadien sur les décisions de guerre. Bourassa accepte cependant une force militaire pour défendre le territoire canadien. Correction indulgente : une comparaison courte, même en une phrase, suffit si les deux positions sont identifiables. Exemple suffisant : Les impérialistes veulent envoyer des soldats pour aider le Royaume-Uni, tandis que les nationalistes veulent que le Canada se concentre sur sa propre défense. Accepter aussi une opposition simple entre participation aux guerres de l’Empire et refus des conflits qui ne concernent pas le Canada. Ne pas exiger tous les arguments, les noms, les dates, une citation, les numéros des documents, le détail de l’aide militaire ou une preuve distincte par groupe. Tolérer les fautes de langue. Si une seule position est expliquée, la reconnaître et demander seulement celle de l’autre groupe. Une réponse disant simplement qu’ils ne sont pas d’accord est insuffisante. Ne pas assimiler la position de Bourassa au refus de toute défense militaire, de toute guerre dans toutes les circonstances, à l’indépendance immédiate ou à la rupture de tous les liens avec le Royaume-Uni. Ne pas attribuer uniformément une position à tous les anglophones ou francophones. Question courte de section A, sans ARP ni exigence de 150 mots.",
  historicalDocumentIds: IMPERIALISTS_NATIONALISTS_COMPARISON_DOCUMENTS.map(({ id }) => id),
  commonErrors: ["Décrire une seule des deux positions.", "Dire seulement que les groupes sont opposés sans préciser leur position sur la participation aux guerres.", "Affirmer que Bourassa refuse la défense du territoire canadien ou réclame ici une rupture immédiate avec le Royaume-Uni.", "Attribuer une position unique à tous les Canadiens selon leur langue."],
  distractors: [], operationId, sourceIds: sources.map(({ id }) => id), sourceCatalog: sources,
  rationale: "Section A, période 1896–1945, précisions Impérialisme et Nationalisme canadien-français. Deux sources primaires canadiennes de quatre phrases centrées sur la participation militaire : intervention et résolution de Denison du 30 septembre 1899, reproduites en 1909, p. 262; Bourassa, étude publiée en 1903, p. 35. Comparer le soutien militaire à l’Empire au refus de sacrifices dans les conflits étrangers aux intérêts du Canada, en distinguant cette opposition de la défense du territoire. Les adaptations et les références sont conservées dans les informations de source; les titres visibles restent courts.",
  review: { documented: true, historicallyVerified: true, pedagogicallyVerified: false, biasAndLanguageReviewed: true, approvedBy: null, approvedVersion: null, approvedAt: null },
} as const satisfies ApprovedQuestion;
