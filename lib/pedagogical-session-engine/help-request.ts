export type HelpRequestKind = "forgotten" | "needs_method" | "asks_for_answer" | "general";

function asksForCompleteAnswer(normalized: string) {
  // Relier la demande à son objet dans la même phrase. « Une solution… le
  // document montre… » décrit un raisonnement, pas une demande adressée à Socrato.
  return normalized.split(/[.!?;\n]+/).some(sentence => {
    const clause = sentence.trim();
    const namesAnswer = /\b(reponse|solution|quoi (?:ecrire|dire|repondre))\b/.test(clause);
    const requestsIt = /\b(je (?:veux|voudrais|souhaite)|peux[- ]?tu|pourrais[- ]?tu|tu peux|c['’ ]?est quoi|quelle est)\b/.test(clause)
      || /^(?:(?:s['’ ]?il te plait|svp|stp|socrato)[ ,:]*)?(donne|dis|ecris|reponds|revele|montre)(?:[- ]moi)?\b/.test(clause);
    const delegatesWork = /\b(fais|reponds|ecris)(?:-le|-la)?\s+(?:a ma place|pour moi)\b/.test(clause);
    return (namesAnswer && requestsIt) || delegatesWork;
  });
}

export function explicitHelpRequestKind(content: string): HelpRequestKind | null {
  const normalized = content.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("fr-CA").trim();
  if (asksForCompleteAnswer(normalized)) return "asks_for_answer";
  if (/\b(je ne sais pas comment|je sais pas comment|comment (?:faire|repondre|commencer)|aide[- ]?moi a commencer)\b/.test(normalized)) return "needs_method";
  if (/\b(je ne sais plus|je sais plus|je ne me souviens plus|je me souviens plus|aucune idee)\b/.test(normalized)) return "forgotten";
  if (/\b(je ne sais pas|je sais pas|aide[- ]?moi|peux[- ]?tu m['’]?aider)\b/.test(normalized)) return "general";
  return null;
}

export function isExplicitHelpRequest(content: string) {
  return explicitHelpRequestKind(content) !== null;
}

// Une hésitation peut précéder une vraie réponse. Seules les demandes
// autonomes doivent court-circuiter la lecture de la proposition en section A.
export function sectionAHelpRequestKind(content: string): HelpRequestKind | null {
  const kind = explicitHelpRequestKind(content);
  if (kind === "asks_for_answer") return kind;
  const text = content.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
  if (/^(?:jsp|j[’' ]?sais pas|je (?:ne )?sais pas)(?: trop)?(?:[, ]+(?:stp|svp|socrato))?[ !?.…]*$/u.test(text)) return "general";
  if (kind && /(?:\bmais\b|\bje (?:dirais|pense|crois) que\b|\bma reponse (?:est|c.est)|[.!?]\s+(?:la|le|les|en|c.est|ils?|elles?)\b)\s*[, :]?\s*[a-z0-9]/u.test(text)
    && !/\b(?:aide[- ]?moi|comment (?:faire|commencer|repondre)|peux[- ]?tu)\b/.test(text)) return null;
  return kind;
}

// En section C, une hésitation dans un texte rédigé ne doit pas masquer les idées
// déjà écrites. Les demandes autonomes et demandes de corrigé restent des aides.
export function sectionCHelpRequestKind(content: string): HelpRequestKind | null {
  const kind = explicitHelpRequestKind(content);
  if (!kind || kind === "asks_for_answer") return kind;
  const hasStatement = content.split(/[.!?;\n]+|,\s*mais\s+/iu).some(sentence =>
    !explicitHelpRequestKind(sentence) && (sentence.match(/[\p{L}\p{N}]+/gu)?.length ?? 0) >= 6
  );
  return hasStatement ? null : kind;
}
