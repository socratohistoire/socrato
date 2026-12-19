import type { SectionBTemplate } from "./section-b-validation.ts";
import { expectedDocumentChoice } from "./industrialisation-partie-b.ts";
import { MIGRATIONS_DOCUMENT_FEEDBACK } from "./migrations-partie-b-correction.ts";
import { expectedEgliseCatholiqueDocumentChoice, EGLISE_CATHOLIQUE_DOCUMENT_FEEDBACK } from "./eglise-catholique-partie-b.ts";
import { expectedPolitiqueNationaleDocumentChoice, POLITIQUE_NATIONALE_DOCUMENT_FEEDBACK } from "./politique-nationale-partie-b.ts";

const factory: Record<number,string> = {
  1: "Les métiers à tisser de la filature illustrent la mécanisation de la production.",
  2: "Le paysage montréalais aide à situer les manufactures et les voies de transport en milieu urbain.",
  3: "Le regroupement des distributeurs d’électricité date de la Révolution tranquille, après la période étudiée.",
  4: "L’apprenti décrit sa faible rémunération et les amendes qui peuvent la réduire.",
  5: "Le canal de Lachine assure le transport des marchandises et fournit de l’énergie aux manufactures.",
  6: "Les chiffres donnent le contexte de l’urbanisation au Canada. Ils ne mesurent pas le nombre d’usines au Québec.",
  7: "L’usine Singer fabrique du matériel durant la Deuxième Guerre mondiale, bien après 1896.",
  8: "La mobilisation pour les neuf heures distingue le regroupement des travailleurs, leur action et leur objectif.",
  9: "L’horaire d’Adèle Lavoie montre la durée du travail dans une manufacture. Il décrit son expérience.",
  10: "La souffleuse de Sicard date des années 1920, après la période étudiée.",
};

type Source = { number: number; correction?: string; supports?: string | readonly string[] | null };
// Utiliser l’identifiant d’origine pour lire la clé, le rang visible pour l’élève.
export function readDocument(template: SectionBTemplate, doc: Source) {
  const n = doc.number;
  switch (template) {
    case "industrialisation": return { useful: expectedDocumentChoice(n) === "direct", explanation: factory[n] };
    case "migrations": return MIGRATIONS_DOCUMENT_FEEDBACK[n];
    case "politique-nationale": return { useful: expectedPolitiqueNationaleDocumentChoice(n) === "direct", explanation: POLITIQUE_NATIONALE_DOCUMENT_FEEDBACK[n] };
    case "eglise-catholique": return { useful: expectedEgliseCatholiqueDocumentChoice(n) === "direct", explanation: EGLISE_CATHOLIQUE_DOCUMENT_FEEDBACK[n] };
    default: return { useful: !!doc.supports?.length, explanation: doc.correction ?? "" };
  }
}

export function readingResult(template: SectionBTemplate, ordered: readonly Source[], choices: Record<number,string>) {
  let correct = 0, skipped = 0;
  const errors = ordered.flatMap((doc, index) => {
    const choice = choices[doc.number];
    if (!choice) { skipped++; return []; }
    const { useful, explanation } = readDocument(template, doc);
    if (choice === (useful ? "direct" : "exclude")) { correct++; return []; }
    const reason = explanation.replace(/^(?:Utile|À écarter|À discriminer)[^.:]*:\s*/iu, "").split(/(?<=[.!?])\s/u)[0];
    return [{ number: index + 1, label: useful ? "Utile" : "À écarter", reason: reason[0].toUpperCase() + reason.slice(1) }];
  });
  return { correct, skipped, errors };
}
