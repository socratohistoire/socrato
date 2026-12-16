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
