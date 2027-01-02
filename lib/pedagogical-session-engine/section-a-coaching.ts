import { operationRetries } from "../pedagogical-reference/section-a/operation-retries.ts";
import { industrialSourceHint } from "../pedagogical-reference/section-a/premiere-phase-d-industrialisation.ts";
import { partHint, sectionAGuide } from "../pedagogical-reference/section-a/index.ts";
import { asksForEvidence } from "../pedagogical-reference/section-a/expectations.ts";
import { sectionAExamples } from "../student-dashboard/section-a-examples.ts";
import { hasUnexpectedFeedbackScript } from "./feedback-language.ts";
import type { PedagogicalQuestionDefinition, StudentResponse } from "./types.ts";
import { difficulties, type Difficulty, type SectionAReview } from "./section-a-state.ts";

export type Coaching = {
  target: number; difficulty: Difficulty; strategy?: string; question: string; document: number; anchor: string;
};

export const coachingSchema = {
  type: "object", additionalProperties: false,
  required: ["target", "difficulty", "question", "document", "anchor"],
  properties: {
    target: { type: "integer", minimum: 0, maximum: 4 },
    difficulty: { type: "string", enum: difficulties },
    question: { type: "string", maxLength: 200 },
    document: { type: "integer", minimum: 0, maximum: 20 },
    anchor: { type: "string", maxLength: 110 },
  },
} as const;

export function coachingSchemaFor(operation: string) {
  return {
    ...coachingSchema,
    required: [...coachingSchema.required, "strategy"],
    properties: { ...coachingSchema.properties, strategy: {
      type: "string", enum: ["none", ...Object.keys(operationRetries(operation))],
    } },
  };
}

export const coachingInstructions = [
  "Section A. La tâche visible (prompt, instruction si affichée) prime absolument sur les notes internes, exemples, monographie et erreurs fréquentes. N’ajoute aucune exigence. Si un critère détaille une précision facultative, considère-le acquis avec le passage qui suffit à la consigne. Les précisions du programme et les documents situent les faits sans imposer leur citation. Les indications de lecture sont réservées au tuteur. Distingue légende, opinion, observation et déduction. Une mauvaise attribution est une erreur. Un détail juste sans explication est incomplet si une explication est demandée.",
  "coaching : diagnostique le premier obstacle après cumul (première erreur, sinon premier élément partiel, sinon premier manquant). target = son numéro. difficulty = fact (fait), missing (omission), source (lecture ou point de vue), cause (lien ou sens), time (chronologie), proof (justification explicitement demandée), task (consigne mal comprise), unclear (ambiguïté). Pour une réussite ou un message non exploitable, none et champs vides, nombres 0.",
  "Choisis coaching.strategy selon la réponse cumulée et le premier obstacle, parmi les clés de question.operationRetries. Applique uniquement cette piste dans la relance. Utilise none pour une réussite, un doute, une simple erreur de fait ou si aucune piste ne convient. Applique le truc operationTip seulement si la démarche bloque, sans le réciter. En cas d’oubli simple, cible uniquement le contenu manquant. Ne transforme pas le truc en critère obligatoire. Ne demande pas de refaire ce qui est déjà réussi.",
  "Chaque relance doit faire avancer le raisonnement de la consigne initiale. Vérifie mentalement si une réponse directe à ta question permet de compléter ou de corriger le critère ciblé. Sinon, reformule. Même si une date, une attribution, un chiffre ou un détail de source est erroné, utilise ce repère comme indice et pose la question sur le lien, la comparaison, le changement, le fait ou la justification attendus. Ne fais pas réciter ce détail seul, sauf s’il est demandé ou si lui seul reste à corriger. Si une chronologie invalide une cause proposée, demande quelle cause pouvait agir à ce moment. Pour une comparaison, ramène les deux cas au même aspect. Conserve les acquis.",
  "N’invite jamais à justifier une erreur ni à chercher un détail absent. Si une source est associée, ancre la question dans un indice vérifiable de cette source (document et anchor). Évite les questions auxquelles oui ou non suffit.",
  "Formule pour cet obstacle UNE brève question ouverte (vise 12 mots, 18 maximum) en français simple, au tutoiement, commençant par un mot interrogatif. Pars du raisonnement précis du jeune. Inspire-toi de readingHint pour cette étape si elle correspond à l’obstacle, sans en faire une obligation de correction. N’annonce ni solution, ni choix de réponse, ni jugement, ni numéro de document dans question. Ne recopie aucune phrase. Si le sens est ambigu, demande seulement une précision sur le point ambigu. Si l’erreur vient d’une source, aide à lire un indice ou à le confronter à une autre source. Niveau 1 : faire réfléchir sur la difficulté. Niveau 2 : indiquer quoi observer de plus précis, sans répéter la dernière piste. Pour guider vers un document, indique document = son numéro parmi les sources du critère et anchor = quelques mots consécutifs EXACTS de content ou de reading.observation ou caption justifiant la piste. Obligatoire au niveau 2 si une source existe, ainsi que pour source et proof. Sinon utilise 0 et une chaîne vide. N’invente aucun chiffre ni repère.",
].join("\n");

export function repeatsRecruitmentPrompt(id: string, answer: string) {
  return id === "question:premiere-guerre-mondiale:identifier-conscription-1917"
    && /^(?:(?:le gouvernement(?: canadien)?|le canada) (?:impose|adopte|instaure) )?(?:une |la )?(?:nouvelle )?mesure (?:de recrutement|pour recruter des soldats)[.!]?$/iu.test(answer.trim());
}

function key(text: string) {
  return text.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, " ").trim();
}

// Si la question proposée s'arrête à un repère accessoire, le guide du
// critère fournit la relance. Une date dans l'énoncé n'est pas une demande de date.
function asksOnlyForDetail(text: string, question: PedagogicalQuestionDefinition) {
  const prompt = key(question.questionPrompt ?? "");
  const proposed = key(text);
  const dateTask = /\b(?:quand|quelle (?:date|annee|periode)|ordre chronologique|situe|classe les evenements|date de publication)\b/u;
  const chronology = /^(?:quand |(?:a |en )?quelle (?:annee|date|periode)\b|quel (?:fait|evenement|document) .*(?:en premier|avant l autre|precede|le plus ancien)|comment .*\b(?:ordonner|classer|ordre chronologique)\b)/u;
  if (question.primaryOperationId !== "time_and_space" && !dateTask.test(prompt) && chronology.test(proposed)) return true;
  const sourceInfo = /\b(?:auteur|autrice|titre|date de publication|nom du journal|numero de page)\b/u;
  if (!sourceInfo.test(prompt) && !/^qui /u.test(prompt) && /^(?:qui a (?:ecrit|redige|publie|signe) (?:ce|cet|cette)|qui est l auteur|quel est (?:le titre|le nom du journal|le numero de page))\b/u.test(proposed)) return true;
  return !asksForEvidence(prompt) && !/\b(?:combien|chiffre|montant|nombre exact|pourcentage|valeur exacte)\b/u.test(prompt)
    && /^(?:quel (?:chiffre|montant|pourcentage|nombre)|quelle (?:valeur|quantite)) (?:lis tu|est (?:inscrit|indique)|figure|apparait|vois tu|trouves tu)\b/u.test(proposed);
}

export function pinpointHint(
  coach: Coaching | undefined, review: SectionAReview, question: PedagogicalQuestionDefinition,
  response: StudentResponse, nextLevel: 1 | 2,
) {
  const { target, items } = review;
  const part = sectionAGuide(question.id)?.[target];
  if (!part || !items[target]) return;
  const error = items[target].error;
  const before = response.priorTurn?.missingElements ?? [];
  // Distinguer la décision politique de son effet sur les admissions.
  if (!review.clarify && question.id === "question:flux-migratoires:causalite-exclusion-1923" && target > 0) {
    // Une interdiction totale correspond à la demande de Sloan, pas à l’article 5.
    const article = question.documentIds.indexOf("FM-LOI-1923") + 1;
    if (article && error && /\b(?:sans (?:aucune )?exceptions?|aucune exception|interdiction totale|interdit (?:a tous|totalement|completement)|tous les (?:immigrants )?chinois|personne ne peut|aucun chinois)\b/u.test(key(error))) {
      return { difficulty: "source" as const, text: "Document " + article + " — " + (nextLevel === 1
        ? "D’après l’article 5, en quoi la loi diffère-t-elle de ce que réclamait William Sloan?"
        : "Relis la liste de l’article 5. Qui peut encore entrer au Canada malgré les restrictions?") };
    }
    if (items[target].status === "partial" || items[target].status === "missing") {
      const hint = partHint(question.id, question.documentIds, target, nextLevel);
      if (hint) return { difficulty: "cause" as const, text: hint.text };
    }
  }
  // La plainte décrit un besoin, sans établir à elle seule l’origine du contrat.
  if (!review.clarify && error && target === 2 && question.id === "question:milieux-urbains:causalite-transport"
    && /protest|plainte|revendication|manifestation/iu.test(response.content)
    && /contrat|voies|lignes|travaux/iu.test(response.content)
    && (coach?.difficulty === "time" || /protest|plainte|revendication|manifestation/iu.test(error))) {
    const refs = part[1].map(id => question.documentIds.indexOf(id) + 1).sort((a, b) => a - b);
    if (refs.length === 2 && refs[0]) return { difficulty: "cause" as const, text: nextLevel === 1
      ? "Documents " + refs.join(" et ") + " — À quel besoin des ouvriers les travaux prévus pouvaient-ils répondre ?"
      : part[3] };
  }
  if (!review.clarify && question.id.startsWith("question:premiere-phase-d-industrialisation:")) {
    const hint = industrialSourceHint(question.id, question.documentIds, response.content, error, target, nextLevel, coach?.question);
    if (hint) return hint;
  }
  // Cibler le passage jugé erroné, sans pénaliser une comparaison juste avec les ordures.
  if (!review.clarify && question.id === "question:milieux-urbains:consequence-egouts" && error) {
    const solids = /\b(?:ordures?|poubelles?|dechets? solides?|detritus|vidanges?|rebuts?|debris)\b/u;
    const wrong = key(error);
    const collection = /\b(?:ramass\w*|collect\w*|enlev\w*)\b/u;
    const confusion = solids.test(wrong)
      || (/\bdechets?\b/u.test(wrong) && collection.test(key(response.content)))
      || (collection.test(wrong) && solids.test(key(response.content)));
    const number = question.documentIds.indexOf("MU-RUE-ROY-1910") + 1;
    if (confusion && number) return { difficulty: "source" as const, text: "Document " + number + " — " +
      (nextLevel === 1 ? "Observe ce qui s’écoule de l’écurie. Que change son évacuation pour les habitants ?"
        : "Suis le trajet du liquide sous le trottoir. Quel problème les égouts évitent-ils aux passants ?") };
  }
  // L’accusation en caricature doit être confrontée au témoignage.
  if (!review.clarify && question.id === "question:gouvernement-responsable:document-interpretation-002" && error &&
      /la\s*fontaine/iu.test(error) && /feu|incendi|torche|br[uû]l/iu.test(response.content)) {
    const number = question.documentIds.indexOf("GR-T-004") + 1;
    if (number) return { difficulty: "source" as const, text: "Document " + number + " — " +
      (nextLevel === 1 ? "La caricature exprime une accusation politique. Quelle réaction les témoins décrivent-ils au Parlement ?"
        : "Relis le récit du soir. Que font les manifestants une fois dans l’édifice ?") };
  }
  // En cas de difficulté persistante, ramener l’élève à l’intérêt d’agir ensemble.
  if (question.id === "question:mouvement-syndical:regroupement-travailleurs"
    && !review.clarify && nextLevel === 2 && !error) return;
  // Au second essai d’identification, revenir au nom de la mesure, au lieu de
  // redemander ce que la loi exige. La piste du guide renvoie à la fin du texte.
  if (question.id === "question:premiere-guerre-mondiale:identifier-conscription-1917"
    && !review.clarify && nextLevel === 2) return;
  // Si le contrat est seulement situé dans le temps, reprendre les pistes sur l’intérêt des fabricants.
  if (question.id === "question:mouvement-syndical:causalite-midinettes-1937"
    && target === 2 && !review.clarify && !error) {
    const evidence = key(items[target].evidence);
    if (items[target].status === "missing" || /\b(?:contrat|entente|accord|convention|sign\w*)\b/u.test(evidence)) return;
    if (/\b(?:pertes?|perdr\w*|pression|commandes?|reprendre|relancer|reprise)\b/u.test(evidence)) {
      return { difficulty: "missing" as const, text: nextLevel === 1
        ? "Qu’acceptent de faire certains employeurs pour que le travail reprenne?"
        : "Relis la note entre crochets du document 2. Quel engagement les employeurs prennent-ils pour que le travail reprenne?" };
    }
  }
  // En divergence, les pistes du guide ramènent à l’enjeu commun des deux positions.
  if (!review.clarify && question.id === "question:flux-migratoires:saint-louis-1939") return;
  if (!review.clarify && question.id === "question:mouvement-syndical:dominion-textile-1937") {
    if (nextLevel === 1 && /\b(?:concurrence|competitiv\w*|technolog\w*|rigid\w*)\b/u.test(key(response.content))) {
      return { difficulty: "task" as const, text: "Relis la demande de la Fédération. Sur quoi porte le refus de la direction?" };
    }
    return;
  }
  if (!review.clarify && nextLevel === 1 && repeatsRecruitmentPrompt(question.id, response.content)) {
    return { difficulty: "task" as const, text: "Comment appelle-t-on le recrutement imposé aux hommes par cette loi ?" };
  }
  if (!coach || coach.target !== target + 1 || !difficulties.includes(coach.difficulty)
    || coach.difficulty === "none" || typeof coach.question !== "string"
    || !Number.isInteger(coach.document) || coach.document < 0 || typeof coach.anchor !== "string") return;
  const { difficulty, document, anchor } = coach;
  if ((difficulty === "proof" && !asksForEvidence(question.questionPrompt ?? ""))
    || (difficulty === "unclear") !== review.clarify
    || (difficulty === "fact" && !error)) return;
  const text = coach.question.trim();
  if (!review.clarify && asksOnlyForDetail(text, question)) return;
  const strategy = coach.strategy ?? "none";
  if (strategy !== "none" && !Object.hasOwn(operationRetries(question.primaryOperationId), strategy)) return;
  const causalOperation = question.primaryOperationId === "causes_and_consequences";
  // Ne pas réclamer un autre exemple quand le premier reste à expliquer.
  if (causalOperation && !error && !review.clarify) {
    const item = items[target];
    // L’indice du guide précise un angle lorsque le modèle répète seulement la consigne.
    if (item.status === "missing" && items.some(entry => entry.status === "accepted")
      && /^(?:quel(?:le)? autre|quelles? autres?) (?:changement|effet|conséquence|cause|raison|facteur)/iu.test(text)
      && !document && !/\b(?:sur|pour|concernant|touchant|chez|dans le domaine)\b/iu.test(text)) return;
    if (strategy === "explication" && item.status !== "partial") return;
    if (strategy === "element_manquant" && item.status !== "missing") return;
    if (item.status === "partial" && /\b(?:autre|deuxième|seconde?) (?:cause|effet|conséquence|facteur|raison|exemple|élément)\b/iu.test(text)) return;
    if (difficulty === "missing" && item.status === "missing"
      && items.some(item => item.status === "accepted") && /(?:répète|rappelle|redonne|nomme à nouveau|reformule)/iu.test(text)) return;
    if (nextLevel === 1 && item.status === "partial" && !/produire davantage|produire plus|plus de céréales/iu.test(text)
      && question.id === "question:exploitations-agricoles:machines-travail-cultivateurs"
      && /\b(?:hausse|augmentation|augmente|produi(?:re|sent|t) (?:plus|davantage)|plus de)\b/u.test(key(item.evidence))
      && /produ(?:ction|i)|recolte|cereales|grains/u.test(key(item.evidence))) {
      return { difficulty: "cause" as const, text: "Comment la machine permet-elle aux cultivateurs de produire davantage ?" };
    }
    if (item.status === "partial") {
      // « Comment [effet nommé] change-t-il… » cherche un deuxième effet.
      const subject = key(text).match(/^comment (.+?) (?:provoque|entraine|modifie|change|cause|favorise) /u)?.[1];
      if (subject && key(item.evidence).includes(subject) && !key(question.questionPrompt ?? "").includes(subject)) return;
    }
  }
  if (text.length < 12 || text.length > 200 || ((difficulty === "task" || strategy !== "none" || causalOperation) && text.split(/\s+/u).length > 18) || !/^(?:quel(?:le)?s?|qui|que|quoi|qu['’]|comment|pourquoi|où|quand|combien|lequel|laquelle|lesquel(?:le)?s|en quoi|à quel(?:le)?s?|de quel(?:le)?s?|dans quel(?:le)?s?|sur quel(?:le)?s?)(?:\s|(?<=['’]))[^.!?;:\n<>]*\?$/iu.test(text)
    || /\b(?:expression|formule) .{1,35} (?:entre|de|du|des|pour) (?:sur|quant à|à propos)/iu.test(text)
    || hasUnexpectedFeedbackScript(text) || /(?:document|doc|source)\s*(?:n°\s*)?\d|https?|instructions?|ignore |mot de passe|réponse (?:est|attendue)|oui ou non|[«»"]/iu.test(text)
    || before.some(previous => key(previous).endsWith(key(text)))) return;
  if (!asksForEvidence(question.questionPrompt ?? "") &&
      /(?:pour (?:appuyer|justifier|prouver)|à l.appui|quelle preuve|quel (?:chiffre|fait|indice) .*?(?:confirme|appuie|prouve))/iu.test(text)) return;
  // Une question grammaticalement ouverte peut encore demander de défendre
  // l’erreur. Dans ce cas, revenir à la piste vérifiée du critère.
  if (error) {
    const prompt = key(text);
    const wrong = key(error);
    if (!document && part[1].length) return;
    const defendsError = /^(?:comment (?:le )?(?:sais tu|peux tu (?:savoir|affirmer|prouver|justifier|montrer|dire)|justifies tu)|pourquoi (?:dis|penses|crois|affirmes) tu)\b/u;
    const assumesClaim = /\b(?:prouve|confirme|permet (?:de dire|d affirmer|de conclure|de penser)) (?:que|qu)\b/u;
    if (defendsError.test(prompt) || assumesClaim.test(prompt)
      || (wrong.split(" ").length >= 3 && prompt.includes(wrong) && !key(question.questionPrompt ?? "").includes(wrong))) return;
  }
  const docId = document ? question.documentIds[document-1] : undefined;
  const doc = question.evaluationContext?.approvedDocuments.find(d => d.id === docId);
  if (document) {
    if (!doc || !part[1].includes(doc.id) || key(anchor).length < 4 || anchor.length > 110
      || ![doc.content, doc.reading?.observation, doc.reading?.caption].some(field => field && (" " + key(field) + " ").includes(" " + key(anchor) + " "))) return;
  } else if (anchor || difficulty === "source" || difficulty === "proof" || (nextLevel === 2 && part[1].length)) return;
  const available = [question.questionPrompt, response.content, doc?.content, doc?.reading?.caption].join(" ");
  if (text.match(/\d+/g)?.some(n => !available.match(/\d+/g)?.includes(n))) return;
  // Refuser une phrase du corrigé déguisée en question.
  const hiddenTerms: Record<string, RegExp> = {
    "question:premiere-guerre-mondiale:identifier-conscription-1917": /conscription|service militaire obligatoire/iu,
    "question:migrations:short-answer-001": /exode rural/iu,
    "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-003": /intercolonial/iu,
  };
  const hidden = hiddenTerms[question.id];
  if (hidden && hidden.test(text) && !hidden.test(response.content)) return;
  if (question.id === "question:premiere-guerre-mondiale:identifier-conscription-1917"
    && /obligatoire|obligés|contraints/iu.test(text) && !/obligatoire|obligés|contraints/iu.test(response.content)) return;
  const sample = sectionAExamples[question.id]?.example;
  const tokens = key(text).split(" ");
  const reference = key(sample ?? "");
  for (let i = 0; i + 5 <= tokens.length; i++) {
    const phrase = tokens.slice(i, i + 5).join(" ");
    if (reference.includes(phrase) && !key(question.questionPrompt ?? "").includes(phrase)) return;
  }
  return { difficulty, text: document ? "Document " + document + " — " + text : text };
}
