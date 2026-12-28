import type { IntellectualOperationId } from "../pedagogical-reference/types.ts";

export type OperationHelpText = { description: string; tip: string };

export const OPERATION_HELP: Record<IntellectualOperationId, OperationHelpText> = {
  time_and_space: {
    description: "Tu dois déterminer quand ou à quel endroit un événement se déroule.",
    tip: "Pars d’un repère connu. Sur une ligne du temps, cherche ce qui vient avant ou après. Sur une carte, repère un fleuve ou une frontière.",
  },
  establish_facts: {
    description: "Tu dois identifier un fait précis sur une personne, un événement ou une situation.",
    tip: "Demande-toi « Qui fait quoi, où et quand ? » et garde seulement les détails qui répondent à la question.",
  },
  differences_and_similarities: {
    description: "Tu dois montrer ce qui est semblable ou différent entre deux réalités ou deux points de vue.",
    tip: "Compare le même aspect des deux côtés. Essaie « Les deux… » pour une ressemblance ou « L’un…, tandis que l’autre… » pour une différence.",
  },
  causes_and_consequences: {
    description: "Tu dois expliquer pourquoi un événement se produit ou ce qu’il entraîne.",
    tip: "Cause → Pourquoi est-ce arrivé ?\nConséquence → Qu’est-ce que cela a provoqué ?",
  },
  changes_and_continuities: {
    description: "Tu dois montrer ce qui se transforme ou ce qui reste semblable au fil du temps.",
    tip: "Compare le même aspect à deux moments. Essaie « Avant…, puis… » pour un changement ou « Dans les deux périodes… » pour une continuité.",
  },
  relationships_between_facts: {
    description: "Tu dois associer un fait historique à ce qui le décrit ou l’illustre.",
    tip: "Repère un indice précis dans le texte ou l’image. À quel événement, personnage ou phénomène cet indice correspond-il ?",
  },
  causal_connections: {
    description: "Tu dois expliquer comment chaque fait contribue à provoquer le suivant.",
    tip: "Imagine une chaîne A → B → C. Explique chaque flèche en complétant « A entraîne B parce que… » puis « B entraîne C parce que… ».",
  },
};

export function sectionAOperationTip(operationId: string) {
  return Object.hasOwn(OPERATION_HELP, operationId)
    ? OPERATION_HELP[operationId as IntellectualOperationId].tip
    : undefined;
}

export const SECTION_B_HELP: OperationHelpText = {
  description: "Tu dois décrire une période en regroupant les faits historiques qui vont ensemble.",
  tip: "Vérifie d’abord le lieu et la période de chaque document. Pour chaque branche du schéma, demande-toi comment les deux précisions se rattachent à l’idée centrale.",
};
