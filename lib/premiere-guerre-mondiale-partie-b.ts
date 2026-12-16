import { restoreSectionBCorrectionProgress, type SectionBCorrections } from "./section-b-correction.ts";
import type { LearningSessionDocument } from "./student-learning-session/types.ts";
import { WAR_ENTRY_COMPARISON_DOCUMENTS } from "./pedagogical-reference/war-entry-comparison-1914-1939.ts";
import { FIRST_WORLD_WAR_CONSCRIPTION_DOCUMENTS } from "./pedagogical-reference/first-world-war-conscription-identification.ts";
import { FIRST_WORLD_WAR_SOCIAL_DOCUMENTS } from "./pedagogical-reference/first-world-war-social-consequences.ts";
import { FIRST_WORLD_WAR_CIVILIAN_DOCUMENTS } from "./pedagogical-reference/first-world-war-civilian-contributions.ts";
import { WESTMINSTER_AUTONOMY_1931_DOCUMENTS } from "./pedagogical-reference/westminster-autonomy-1931.ts";

export const PGM_B_ACTIVITY_ID = "premiere-guerre-mondiale-partie-b-v1";
export const PGM_B_TITLE = "Le Canada, 1914–1918";
export const PGM_B_PROMPT = "Décris la période de mobilisation militaire, économique et sociale que connaît le Canada durant les années 1910.";
export const PGM_B_INSTRUCTION = "Consulte le dossier documentaire. Sélectionne uniquement les documents qui se rapportent à la période et au territoire étudiés, puis remplis le schéma. Formule des réponses courtes et précises.";
export const PGM_B_FIELDS = [
  { id: "object", prompt: "Nomme le conflit auquel le Canada participe durant les années 1910." },
  { id: "recruitment", prompt: "Nomme une mesure qui rend le recrutement militaire obligatoire." },
  { id: "reason", prompt: "Indique pourquoi le gouvernement canadien rend le service militaire obligatoire." },
  { id: "tension", prompt: "Indique une conséquence de cette mesure sur l’unité du Canada." },
  { id: "finance", prompt: "Nomme un moyen utilisé par le gouvernement pour financer l’effort de guerre." },
  { id: "participation", prompt: "Indique comment la population participe à ce financement." },
  { id: "fundingUse", prompt: "Explique à quoi servent les sommes recueillies." },
] as const;
export type PgmBFieldId = (typeof PGM_B_FIELDS)[number]["id"];
export const PGM_B_BRANCHES = [
  { central: "recruitment", details: ["reason", "tension"], label: "La mobilisation militaire" },
  { central: "finance", details: ["participation", "fundingUse"], label: "Le financement de la guerre" },
] as const;
export const PGM_B_EXPECTED: Record<PgmBFieldId, string> = {
  object: "La Première Guerre mondiale. Accepter Grande Guerre ou guerre de 1914-1918. Objet /2 : 2 correct, 1 approximatif ou incomplet, 0 incorrect ou absent.",
  recruitment: "La conscription, le service militaire obligatoire ou l’enrôlement obligatoire. Accepter une formulation équivalente (document 2).",
  reason: "Le nombre de volontaires est insuffisant pour fournir les renforts nécessaires aux troupes canadiennes (document 2). Accepter une formulation équivalente qui relie le manque de volontaires au besoin de soldats; aucune année n’est exigée.",
  tension: "La conscription accentue les tensions ou les divisions entre Canadiens français et Canadiens anglais et fragilise l’unité du Canada. La réponse doit identifier les deux groupes; accepter « francophones et anglophones » comme formulation équivalente. Une mention générale des divisions du pays ou de morts ne suffit pas. Ne pas exiger une position unanime dans chacun des groupes. Bourassa présente un point de vue opposé à la mesure (document 4).",
  finance: "Les emprunts de guerre, l’Emprunt de la Victoire ou l’émission d’obligations par le gouvernement (documents 5 et 9). Accepter les formulations équivalentes; aucun montant, taux ou nom exact n’est exigé. Un autre moyen gouvernemental historiquement juste, comme l’impôt sur le revenu, est recevable si les deux précisions sont cohérentes avec ce moyen. Un don à un organisme de secours ne constitue pas à lui seul un emprunt du gouvernement.",
  participation: "La population achète des obligations ou souscrit à l’emprunt : elle prête ainsi de l’argent au gouvernement (documents 5 et 9). Accepter acheter des obligations sans exiger de mentionner le remboursement ou les intérêts. Ne pas assimiler ce prêt à un don. Si un autre moyen gouvernemental valable est nommé, accepter une participation cohérente avec celui-ci.",
  fundingUse: "Les sommes servent à financer les dépenses militaires, notamment l’entretien et l’approvisionnement des troupes (document 5). Accepter soutenir les soldats, les nourrir, les équiper ou acheter du matériel de guerre. Un seul usage pertinent suffit, sans chiffre ni énumération exhaustive. Le document 7 illustre la production d’obus, sans établir à lui seul l’origine du financement de cette usine.",
};
export function scorePgmBRelation(central: 0 | 1 | 2, details: 0 | 1 | 2) {
  return central === 2 ? 1 + details : central === 1 ? details : details === 2 ? 1 : 0;
}
export type PgmBDocumentChoice = "" | "direct" | "exclude";
export type PgmBDocument = {
  number: number; title: string; date: string; author: string; source: string; urls: string[];
  excerpt?: string; image?: { src: string; alt: string; caption: string };
  supports: readonly PgmBFieldId[] | null; context: "premiere-guerre-mondiale" | "seconde-guerre-mondiale" | "autre"; correction: string;
};
function historical(number: number, document: LearningSessionDocument, supports: readonly PgmBFieldId[] | null, context: PgmBDocument["context"], correction: string): PgmBDocument {
  const base = { number, title: document.title, date: document.dateLabel ?? "", author: document.authorLabel ?? "", source: `Source primaire : ${document.sourceLabel} ${document.rightsLabel ?? ""}`, urls: [...(document.sourceUrls ?? [])], supports, context, correction };
  if (document.content.kind === "historical_excerpt") return { ...base, excerpt: document.content.excerpt };
  if (document.content.kind === "historical_image") {
    // Légendes propres à cette activité; la datation reste dans la référence complète.
    const captions: Record<number, string> = {
      7: "Ouvrières à la British Munitions Supply Company, à Verdun.",
      9: "Affiche canadienne montrant des femmes françaises aux champs en France.",
    };
    const credits: Record<number, string> = {
      7: "Photographe non identifié · Bibliothèque et Archives Canada, a024438",
      9: "Lithographe non identifié, d’après une photographie Brown Bros. · Library of Congress",
    };
    return { ...base, author: credits[number] ?? base.author, image: { src: document.content.localSrc, alt: document.content.alt, caption: captions[number] ?? document.content.visibleCaption ?? document.content.description } };
  }
  throw new Error("Type de document incompatible avec la section B.");
}
export const PGM_B_DOCUMENTS: PgmBDocument[] = [
  historical(1, WAR_ENTRY_COMPARISON_DOCUMENTS[0], ["object"], "premiere-guerre-mondiale", "Utile : l’annonce de 1914 permet de situer l’entrée du Canada dans la Première Guerre mondiale en raison de ses liens avec le Royaume-Uni. Elle ne constitue pas une déclaration de guerre canadienne autonome."),
  historical(2, FIRST_WORLD_WAR_CONSCRIPTION_DOCUMENTS[0], ["recruitment", "reason"], "premiere-guerre-mondiale", "Utile : la loi du 29 août 1917 impose le service aux hommes visés et explique que les volontaires sont trop peu nombreux pour fournir les renforts nécessaires. Elle permet d’identifier la conscription et une raison de son adoption."),
  historical(3, WAR_ENTRY_COMPARISON_DOCUMENTS[1], null, "seconde-guerre-mondiale", "À discriminer : cette allocution de Mackenzie King date du 3 septembre 1939 et concerne la Seconde Guerre mondiale, non le conflit de 1914-1918. La décision du Parlement précède la déclaration canadienne du 10 septembre 1939."),
  historical(4, FIRST_WORLD_WAR_SOCIAL_DOCUMENTS.find(d => d.id === "PGM-SOCIAL-BOURASSA")!, ["tension"], "premiere-guerre-mondiale", "Utile : Bourassa dénonce en 1917 les divisions liées à la conscription et les tensions linguistiques. C’est son point de vue, non la preuve que chaque francophone ou anglophone partage la même opinion."),
  { number: 5, title: "Les emprunts et les dépenses de guerre", date: "1918", author: "Directeur de l’information publique du Canada", excerpt: "Depuis le début de la guerre, le gouvernement canadien a lancé des emprunts au pays. […] La vente de certificats d’épargne de guerre et d’obligations porte à 756 millions de dollars le total des sommes empruntées à la population canadienne. […] Jusqu’au 31 mars 1918, les dépenses totales pour la guerre atteignent environ 875 millions de dollars. Ce montant comprend les dépenses au Canada, en Grande-Bretagne et en France, y compris l’entretien des troupes outre-mer.", source: "Source primaire : Canada’s War Effort, 1914–1918, Directeur de l’information publique du Canada, Ottawa, J. de Labroquerie Taché, imprimeur du Roi, 1918, section 3 Finance, pages imprimées 9–11 (PDF pages 11–13). Quatre phrases traduites et simplifiées : Government Loans, puis Revenue and Expenditure. La deuxième condense le passage sur les certificats, les obligations et le total emprunté à la population. Omissions marquées […]. Les 756 millions concernent les emprunts intérieurs recensés; les 875 millions concernent les dépenses de guerre au 31 mars 1918. Ces deux totaux ne sont pas identiques : les emprunts ne sont pas l’unique source de financement. L’entretien des troupes correspond à upkeep of the troops overseas. Brochure gouvernementale de 1918, domaine public.", urls: ["https://upload.wikimedia.org/wikipedia/commons/e/e9/Canada's_war_effort_1914-1918_(IA_canadaswareffort00canaiala).pdf"], supports: ["finance", "participation", "fundingUse"], context: "premiere-guerre-mondiale", correction: "Utile : le bilan explique que le gouvernement emprunte à la population grâce à la vente de titres et décrit les dépenses de guerre, dont l’entretien des troupes outre-mer. Les montants ne sont pas exigés." },
  { number: 6, title: "Un tarif sur les produits importés", date: "14 mars 1879", author: "Samuel Leonard Tilley, ministre des Finances", excerpt: "Voitures de chemin de fer, wagons, traîneaux, brouettes et véhicules semblables : un droit de 25 % de leur valeur; meubles de maison ou d’ébénisterie : un droit de 35 % de leur valeur. […]", source: "Source primaire : Débats de la Chambre des communes, budget de Samuel Leonard Tilley, 14 mars 1879, p. 420. Court extrait traduit et adapté. Les taux sont ceux annoncés sur ces produits; ils ne décrivent pas une campagne de financement de 1914-1918.", urls: ["https://lop.parl.ca/staticfiles/ParlInfo/Documents/Budgets/En/1879-03-14.pdf"], supports: null, context: "autre", correction: "À discriminer : le budget de 1879 concerne la Politique nationale, avant la période étudiée. Ce tarif n’est pas un emprunt de guerre de 1914-1918." },
  historical(7, FIRST_WORLD_WAR_SOCIAL_DOCUMENTS.find(d => d.id === "PGM-SOCIAL-VERDUN")!, ["fundingUse"], "premiere-guerre-mondiale", "Utile comme illustration du matériel nécessaire à l’effort de guerre : des ouvrières fabriquent des munitions à Verdun entre 1916 et 1918. À relier aux dépenses militaires du document 5. La photo ne prouve pas à elle seule que cette usine est financée par un emprunt précis et ne permet pas d’identifier les obligations."),
  { number: 8, title: "La tenue d’un plébiscite fédéral", date: "24 février 1942", author: "Projet de loi du gouvernement fédéral, reproduit dans Le Devoir", excerpt: "Le gouverneur en conseil peut, par proclamation, ordonner la tenue d’un plébiscite. La proclamation doit énoncer la question qui sera soumise aux votants. Elle doit aussi indiquer la date du scrutin, qui sera la même dans tous les districts électoraux. […]", source: "Source primaire : texte français du projet de Loi de 1942 sur le plébiscite fédéral, reproduit dans Le Devoir, 24 février 1942, p. 10, conservé par le Musée canadien de la guerre. Article 3(1)-(2), trois phrases simplifiées avec omissions […]. Projet adopté en première lecture, non loi définitive à cette date. La consultation de 1942 appartient au contexte de la Seconde Guerre mondiale; elle est distincte de la loi de conscription de 1917.", urls: ["https://www.warmuseum.ca/cwm/exhibitions/newspapers/pdf/1942-02-24_Vol.XXXIII_No.44_Pg.10.pdf"], supports: null, context: "seconde-guerre-mondiale", correction: "À discriminer : le projet de plébiscite fédéral de 1942 se rapporte à la Seconde Guerre mondiale. Il ne permet pas de dater la conscription de la Première Guerre mondiale." },
  historical(9, FIRST_WORLD_WAR_CIVILIAN_DOCUMENTS[1], ["finance", "participation"], "premiere-guerre-mondiale", "Utile : cette affiche canadienne de 1918 invite à souscrire à l’Emprunt de la Victoire en achetant des obligations. La population prête ainsi de l’argent au gouvernement. La scène représente des femmes françaises, mais l’appel financier s’adresse au public canadien. L’achat d’obligations est un prêt, distinct d’un don."),
  historical(10, WESTMINSTER_AUTONOMY_1931_DOCUMENTS[1], null, "autre", "À discriminer : le Statut de Westminster de 1931 appartient à l’entre-deux-guerres et traite de l’autonomie législative du Canada. Il ne décrit pas la mobilisation canadienne entre 1914 et 1918."),
];
export function expectedPgmBDocumentChoice(number: number): Exclude<PgmBDocumentChoice, ""> {
  const doc = PGM_B_DOCUMENTS.find(d => d.number === number);
  if (!doc) throw new Error("Document inconnu.");
  return doc.supports === null ? "exclude" : "direct";
}
export type PgmBDraft = { answers: Record<PgmBFieldId, string>; choices: Record<string, PgmBDocumentChoice>; corrections?: SectionBCorrections; submitted: boolean };
export function emptyPgmBDraft(): PgmBDraft {
  return { answers: Object.fromEntries(PGM_B_FIELDS.map(f => [f.id, ""])) as Record<PgmBFieldId, string>, choices: {}, corrections: {}, submitted: false };
}
export function pgmBMissingCount(draft: PgmBDraft) { return PGM_B_FIELDS.filter(f => !draft.answers[f.id].trim()).length; }
export function restorePgmBDraft(raw: unknown): PgmBDraft {
  const draft = emptyPgmBDraft();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return draft;
  const value = raw as Record<string, unknown>;
  const record = (x: unknown): Record<string, unknown> => x && typeof x === "object" && !Array.isArray(x) ? x as Record<string, unknown> : {};
  for (const field of PGM_B_FIELDS) { const answer = record(value.answers)[field.id]; if (typeof answer === "string") draft.answers[field.id] = answer.slice(0, 1000); }
  for (const doc of PGM_B_DOCUMENTS) { const choice = record(value.choices)[doc.number]; if (choice === "direct" || choice === "exclude") draft.choices[doc.number] = choice; }
  Object.assign(draft, restoreSectionBCorrectionProgress(value.corrections, value.submitted, draft.answers, 1000));
  return draft;
}
export const PGM_B_MODEL_SOURCES = [
  { url: "https://cdn-contenu.quebec.ca/cdn-contenu/education/evaluation-epreuves-ministerielles/guides-parents/Guide-parents-HQC-4e-Sec.pdf", locator: "Guide de décembre 2025, p. 11-12 imprimées : description, sélection documentaire et schéma; p. 16 : objet /2, deux mises en relation /3." },
  { url: "https://cdn-contenu.quebec.ca/cdn-contenu/education/evaluation-epreuves-ministerielles/documents-information/HQC_Precisions_outils_evaluation.pdf", locator: "Précisions 2026-2027, p. 7-9 : grille de section B, trois éléments pour chaque mise en relation et formulations équivalentes." },
] as const;
