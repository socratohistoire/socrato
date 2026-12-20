type CausalStep = { id: string; date?: string; expectedAnswer?: string; acceptedAnswers: readonly string[] };

function normalize(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[’']/g, " ").replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}

/** Vérification locale des réponses courtes : pas d’appel IA ni de validation par fragment. */
export function matchesCausalChainAnswer(step: CausalStep, content: string): boolean {
  const answer = normalize(content);
  if (!answer) return false;
  // Pour cet exercice local, vérifier l'année rattachée directement à
  // l'événement, sans confondre le nom d'une loi avec la date des rébellions.
  const period = step.date?.match(/\b\d{4}\b/g);
  const year = answer.match(/(?:^| )(?:en|de|des|depuis) (\d{4})$/)?.[1]
    ?? answer.match(/^(?:en )?(\d{4}) /)?.[1];
  if (period?.length && year && !/\b(rebellions?|pertes|victimes|apres|avant|entre|plutot|non)\b/.test(answer)
      && (+year < +period[0] || +year > +period[period.length-1])) return false;
  if (step.expectedAnswer && normalize(step.expectedAnswer) === answer) return true;
  if (step.id === "gr-chain-cause") {
    if (/^(?:(?:les partis|les gouvernements) (?:ont du mal|n arrivent pas)|(?:le gouvernement|le ministere) (?:a du mal|n arrive pas)) a (?:obtenir|garder|conserver) (?:la|une) majorite(?: stable| durable)?(?: a l assemblee)?$/.test(answer)) return true;
    // Une négation peut décrire l’absence d’une majorité, ou au contraire nier sa perte.
    if (/^(?:(?:car|parce que) )?aucune? (?:parti|coalition|ministere|gouvernement)(?: ne?)? (?:obtient|a|garde|conserve|reussit a (?:obtenir|garder|conserver)) (?:de|la|une)(?: double)? majorite(?: stable| durable)?(?: a l assemblee| dans les deux sections)?$/.test(answer)) return true;
    if (/\b(?:ont|a|obtiennent|obtient|gardent|garde|conservent|conserve|trouvent|trouve|y a) (?:(?:pas|plus) (?:de |la |une )?|aucune )(?:double )?majorite\b/.test(answer)) return true;
    if (/\b(?:ont|a|obtiennent|obtient|gardent|garde|conservent|conserve) (?:une|la) (?:double majorite|majorite stable)\b/.test(answer)) return false;
  }
  if (/\b(pas|jamais|aucun|aucune|non)\b/.test(answer)) return false;
  if (step.id === "gr-chain-1848" && /\bresponsabilite ministerielle\b/.test(answer)) return true;
  if (step.id === "gr-chain-1849-law" && /\bindemni\w*\b/.test(answer) && /\b(loi|rebellions?)\b/.test(answer)) return true;
  if (step.id === "gr-chain-instability" && /\binstabilit\w*\b/.test(answer) && /\b(politique|minister\w*)\b/.test(answer)) return true;
  if (step.id === "gr-chain-cause" && /\b(perte|perdent)\b/.test(answer) && /\b(confiance|majorite)\b/.test(answer)) return true;
  return step.acceptedAnswers.some(candidate => {
    const expected = normalize(candidate);
    // Les limites de mots évitent « loi » dans « loisir », et l’inclusion inverse
    // accepterait à tort « la », « majorité » ou même une seule lettre.
    return expected.length > 0 && ` ${answer} `.includes(` ${expected} `);
  });
}
