import type { LearningSessionDocument } from "./student-learning-session/types.ts";
import type { SectionBSchemaActivityDefinition, SectionBSchemaDocument } from "./section-b-schema-activity.ts";
import { LAURIER_BOER_WAR_COMPROMISE_DOCUMENTS } from "./pedagogical-reference/laurier-boer-war-compromise.ts";
import { IMPERIALISTS_NATIONALISTS_COMPARISON_DOCUMENTS } from "./pedagogical-reference/imperialists-nationalists-comparison.ts";
import { FIRST_WORLD_WAR_CONSCRIPTION_DOCUMENTS } from "./pedagogical-reference/first-world-war-conscription-identification.ts";
import { FIRST_WORLD_WAR_CIVILIAN_DOCUMENTS } from "./pedagogical-reference/first-world-war-civilian-contributions.ts";
import { WESTMINSTER_AUTONOMY_1931_DOCUMENTS } from "./pedagogical-reference/westminster-autonomy-1931.ts";

function excerpt(number: number, document: LearningSessionDocument, supports: readonly string[] | null, context: string, correction: string): SectionBSchemaDocument {
  if (document.content.kind !== "historical_excerpt") throw new Error("Un extrait historique est requis.");
  return { number, title: document.title, date: document.dateLabel ?? "", author: document.authorLabel ?? "", source: `Source primaire : ${document.sourceLabel} ${document.rightsLabel ?? ""}`, urls: [...document.sourceUrls ?? []], excerpt: document.content.excerpt, supports, context, correction };
}
const poster = FIRST_WORLD_WAR_CIVILIAN_DOCUMENTS[1];
if (poster.content.kind !== "historical_image") throw new Error("L’affiche doit être un document visuel.");

const BOERS_B_SOURCE_DOCUMENTS = [
    excerpt(1, LAURIER_BOER_WAR_COMPROMISE_DOCUMENTS[0], ["object"], "boers", "Utile : ce récit contemporain décrit l’ultimatum entre les républiques boers et le Royaume-Uni en Afrique du Sud. Mahan est un auteur contemporain du conflit, pas un témoin oculaire de tous les faits."),
    excerpt(2, LAURIER_BOER_WAR_COMPROMISE_DOCUMENTS[1], ["decision", "recruitment", "expenses"], "boers", "Utile : Laurier explique l’envoi de volontaires et la prise en charge de leur transport. Le Canada assume aussi l’équipement du premier contingent, mais le discours sélectionné met l’accent sur le transport. Ne pas transformer le compromis en conscription ou en financement intégral de la guerre."),
    excerpt(3, IMPERIALISTS_NATIONALISTS_COMPARISON_DOCUMENTS[0], ["ideologies", "imperialists"], "boers", "Utile : Denison exprime une position impérialiste favorable à l’envoi de soldats pour soutenir l’Empire. Le texte est prononcé en 1899 puis reproduit dans son livre de 1909; la date de reproduction ne rend pas le témoignage hors sujet."),
    excerpt(4, IMPERIALISTS_NATIONALISTS_COMPARISON_DOCUMENTS[1], ["ideologies", "nationalists"], "boers", "Utile : Bourassa revient en 1903 sur la guerre en Afrique du Sud et critique une participation sans intérêt ni contrôle canadien. Ce retour sur le conflit est pertinent malgré sa publication après 1902. Il accepte la défense du territoire canadien."),
    {
      number: 5, title: "Un contingent au départ de Québec", date: "1899", author: "Samuel H. N. Kennedy · BAnQ, P600,S6,D1,P772",
      source: "Source primaire : photographie du défilé du contingent canadien avant son départ pour l’Afrique du Sud, rue Saint-Jean à Québec, prise depuis les fortifications. BAnQ, P600,S6,D1,P772; reproduction Wikimedia Commons, fichier Cérémonie militaire 1899.jpg, 647 × 854 pixels. Ancienne photographie canadienne, domaine public; aucune image du RÉCIT utilisée.",
      urls: ["https://commons.wikimedia.org/wiki/File:C%C3%A9r%C3%A9monie_militaire_1899.jpg"],
      image: { src: "/historical-documents/boers-section-b/quebec-contingent-1899.jpg", width: 647, height: 854, alt: "Un contingent de militaires canadiens défile rue Saint-Jean, à Québec, au milieu d’une foule, avant de partir pour l’Afrique du Sud.", caption: "Des militaires canadiens défilent à Québec avant leur départ pour l’Afrique du Sud." },
      supports: ["object"], context: "boers", correction: "Utile : la photographie illustre le départ d’un contingent canadien vers l’Afrique du Sud. Elle ne suffit pas, à elle seule, à prouver le volontariat ou les modalités de financement.",
    },
    {
      number: 6, title: "L’artillerie canadienne en Afrique du Sud", date: "vers 1900", author: "Photographe non identifié · Australian War Memorial, P00653.096",
      source: "Source primaire : Canadian Field Artillery moving through Cape Town, c.1900. Australian War Memorial, P00653.096, don T. Collins. Notice : item copyright expired, public domain. Image originale de la collection, 640 × 490 pixels; aucun ajout généré.",
      urls: ["https://www.awm.gov.au/collection/C47773"],
      image: { src: "/historical-documents/boers-section-b/artillerie-cap-1900.jpg", width: 640, height: 490, alt: "Des artilleurs canadiens et leurs attelages traversent une rue du Cap, en Afrique du Sud.", caption: "L’artillerie canadienne traverse la ville du Cap, en Afrique du Sud." },
      supports: ["object"], context: "boers", correction: "Utile : ce document montre la présence militaire canadienne en Afrique du Sud pendant le conflit. Ne pas présenter cette photographie comme une preuve directe des opinions de la population au Canada.",
    },
    {
      number: 7, title: "Un dirigeant canadien", date: "1915", author: "Bain News Service · Library of Congress, LCCN 2014702078",
      source: "Source primaire : R. L. Borden, photographie de Bain News Service, 1915. Library of Congress, George Grantham Bain Collection, LCCN 2014702078, négatif ggbain.22139. Reproduction recadrée sur Wikimedia Commons, 1299 × 1665 pixels. Domaine public, sans restriction connue de publication dans la collection Bain. Le recadrage publié conserve le visage et le buste; aucune génération d’image.",
      urls: ["https://www.loc.gov/pictures/item/2014702078/", "https://commons.wikimedia.org/wiki/File:Prime_Minister_Borden_LCCN2014702078_(cropped).jpg"],
      image: { src: "/historical-documents/boers-section-b/borden-bain-1915.jpg", width: 1299, height: 1665, alt: "Portrait photographique de Robert Borden en costume, avec une moustache et les cheveux blancs.", caption: "Portrait de Robert Borden." },
      supports: null, context: "premiere-guerre-mondiale", correction: "À écarter : ce portrait de 1915 ne documente pas la décision gouvernementale de 1899, prise par Laurier, ni les conditions de l’expédition. Borden devient premier ministre en 1911. Cela ne signifie pas qu’il était absent de la vie politique pendant la guerre des Boers.",
    },
    excerpt(8, FIRST_WORLD_WAR_CONSCRIPTION_DOCUMENTS[0], null, "premiere-guerre-mondiale", "À écarter : la Loi du service militaire de 1917 impose un recrutement obligatoire pendant la Première Guerre mondiale. Ce n’est pas le mode de recrutement de l’expédition de 1899."),
    {
      number: 9, title: "Un appel au financement", date: "1918", author: poster.authorLabel ?? "", source: `Source primaire : ${poster.sourceLabel} ${poster.rightsLabel ?? ""}`, urls: [...poster.sourceUrls ?? []],
      image: { src: poster.content.localSrc, width: 2601, height: 3806, alt: "Affiche canadienne montrant trois femmes françaises tirant une charrue, avec les mots Elles servent la France et Souscrivons à l’Emprunt de la Victoire.", caption: "Affiche canadienne invitant à souscrire à l’Emprunt de la Victoire." },
      supports: null, context: "premiere-guerre-mondiale", correction: "À écarter : cet appel à l’Emprunt de la Victoire concerne la Première Guerre mondiale. Il ne documente pas les frais de transport du contingent envoyé en Afrique du Sud.",
    },
    excerpt(10, WESTMINSTER_AUTONOMY_1931_DOCUMENTS[1], null, "entre-deux-guerres", "À écarter : le Statut de Westminster de 1931 concerne l’autonomie législative des dominions. Il ne décrit pas la décision canadienne de 1899 ni les réactions à cette expédition."),
] as const satisfies readonly SectionBSchemaDocument[];

export const BOERS_B_ACTIVITY = {
  id: "boers-partie-b-v2", template: "boers", title: "Le Canada au tournant du XXᵉ siècle", periodLabel: "1896–1945",
  prompt: "Décris la participation du Canada à un conflit outre-mer et les débats politiques qu’elle suscite entre 1899 et 1902.",
  instruction: "Consulte le dossier documentaire. Sélectionne uniquement les documents qui se rapportent à la période et au sujet étudiés, puis remplis le schéma. Formule des réponses courtes et précises.",
  fields: [
    { id: "object", prompt: "Nomme le conflit auquel le Canada participe durant cette période." },
    { id: "decision", prompt: "Décris la décision du gouvernement canadien concernant sa participation à ce conflit." },
    { id: "recruitment", prompt: "Indique le mode de recrutement retenu pour cette expédition." },
    { id: "expenses", prompt: "Indique un type de dépense assumé par le gouvernement canadien pour cette expédition." },
    { id: "ideologies", prompt: "Nomme les deux courants d’idées qui s’opposent au Canada au sujet de cette participation." },
    { id: "imperialists", prompt: "Indique pourquoi les partisans de l’intervention souhaitent cette participation." },
    { id: "nationalists", prompt: "Indique pourquoi des opposants refusent cette participation." },
  ],
  branches: [
    { central: "decision", details: ["recruitment", "expenses"] },
    { central: "ideologies", details: ["imperialists", "nationalists"] },
  ],
  documents: [3, 8, 5, 2, 10, 1, 7, 4, 9, 6].map((originalNumber, index) => ({
    ...BOERS_B_SOURCE_DOCUMENTS[originalNumber - 1], number: index + 1,
  })),
} as const satisfies SectionBSchemaActivityDefinition;
