import { operationRetries } from "../pedagogical-reference/section-a/operation-retries.ts";
import { coachingSchemaFor } from "./section-a-coaching.ts";
import { sectionAOperationTip } from "../student-learning-session/operation-help.ts";
import { diagnose, diagnosticInstructions, diagnosticSchema, type Diagnostic } from "../history-diagnostics/diagnosis.ts";
import { rubric } from "../history-diagnostics/rubrics.ts";
import { beforeRefusal } from "./pedagogical-check.ts";
import { writingGuides } from "../pedagogical-reference/section-c-proofs.ts";
import { reviewWriting, writingContext, writingInstructions, writingSchema } from "./section-c-review.ts";
import { sectionAExamples } from "../student-dashboard/section-a-examples.ts";
import { asksForEvidence, minimumAnswer, operationGuidance, visibleInstruction } from "../pedagogical-reference/section-a/expectations.ts";
import { validReview } from "./section-a-state.ts";
import { alignQuoteToSource as alignARPQuoteToSource } from "./align-quote.ts";
export { alignARPQuoteToSource };
import { sectionAGuide } from "../pedagogical-reference/section-a/index.ts";
import { REVIEW_INSTRUCTIONS, REVIEW_SCHEMA, reviewSectionA } from "./section-a-review.ts";
import { simplifyIndustrializationReasons } from "../pedagogical-reference/industrialization-evaluation.ts";
import { createResponseRevision } from "../student-learning-session/response-revision.ts";
import type { ResponseAnalyzer } from "./ports.ts";
import type { PedagogicalQuestionDefinition, StructuredResponseAnalysis, StudentResponse } from "./types.ts";
import { discardUnknownPedagogicalIds, InvalidAnalysisError, validateStructuredAnalysis } from "./validation.ts";
import { isExplicitHelpRequest } from "./help-request.ts";
import { PEDAGOGICAL_ANALYSIS_CONTRACT_V2 } from "./pedagogical-contract-v2.ts";
import { recordAICall } from "./ai-call-tracking.ts";
import { runQueuedAnalysis } from "./analysis-queue.ts";
import { sanitizeGeneratedFeedbackLanguage } from "./feedback-language.ts";

type FetchLike = (input: string | URL | Request, init?: RequestInit) => Promise<Response>;

export type OpenAIPedagogicalAnalyzerOptions = {
  apiKey: string;
  model: string;
  fetch?: FetchLike;
  endpoint?: string;
  contractVersion?: "v1" | "v2";
  requestTimeoutMs?: number;
  retryBaseDelayMs?: number;
};

const DEFAULT_REQUEST_TIMEOUT_MS = 18_000;
const MAX_AI_CALLS_PER_STUDENT_RESPONSE = 2;

class OpenAIRequestError extends Error {
  constructor(readonly status: number, readonly requestId?: string) {
    super(`L’analyse OpenAI a échoué (${status}).`);
  }
}

const ARP_PART_SCHEMA = {
  type: "object", additionalProperties: false, required: ["quote", "status", "comment"],
  properties: {
    quote: { type: "string", maxLength: 2000 },
    status: { type: "string", enum: ["present", "missing", "incorrect", "partial"] },
    comment: { type: "string", maxLength: 600 },
  },
} as const;
const ARP_INSTRUCTIONS = `ACCOMPAGNEMENT ARP — Prioritaire pour writingMethod=ARP seulement :
Après toute réponse substantielle, commence par repérer TOUS les éléments de réponse demandés, même ceux absents. Retourne arpAnalysis : un objet par élément, avec son intitulé, affirmation, reason et evidence. Pour les autres questions ou une demande d’aide sans texte évaluable, retourne [].
A = affirmation qui répond à la consigne; R = raison expliquant pourquoi/comment cette affirmation répond à la question; P = preuve constituée d’un fait précis et pertinent du dossier qui appuie la raison et l’affirmation. Une simple répétition générale de la cause ou de sa raison (par exemple « les gouvernements changent souvent » après « instabilité gouvernementale ») ne constitue pas à elle seule un fait documentaire précis. Cherche un exemple observable dans le dossier, tel qu’un événement, une mesure, une situation décrite avec précision ou une donnée; une date ou un chiffre ne sont pas obligatoires en soi. Le mot « preuve », un numéro de document, une citation littérale ou trois phrases séparées ne sont pas exigés. Une même phrase peut remplir plusieurs fonctions : accepte alors des extraits qui se chevauchent. N’invente pas une absence en exigeant une répétition du même fait.
Pour chaque partie, quote reproduit exactement un passage de studentResponse, sans le réécrire ni le compléter. status=present si présent et juste, incorrect si faux, partial si incomplet, missing si absent (quote=""). comment est une courte précision adressée à l’élève, sans phrase modèle. Pour chaque composante missing, partial ou incorrect, comment contient au maximum deux courtes phrases (environ 40 mots au total) : une seule précision sur la lacune ou l’erreur, puis une question-piste orientant vers un document numéroté ou un tableau précis. Évite toute répétition entre la précision et la piste; ne reformule pas le même diagnostic deux fois. L’élève lit cette aide et saisit sa correction dans cette case ARP : ne renvoie pas cette piste uniquement dans missingElements. Pour une composante présente et juste, comment peut rester vide. Pour une révision limitée, les acquis réellement démontrés dans priorTurn peuvent être indiqués avec quote="", status=present et comment commençant par « Acquis au tour précédent »; ne les réclame pas de nouveau. Ne cite pas le corrigé comme si c’était le texte de l’élève.
Vérifie pour chaque élément la justesse de l’affirmation, de la raison et du fait documentaire, puis la cohérence des liens A→R→P dans coherence. Une preuve vraie peut ne pas appuyer la raison : signale alors to_review. Si une affirmation, une raison ou une preuve contient une contradiction historique, ne sélectionne pas seulement une autre phrase juste pour classer cette composante present : cite le passage problématique dans la composante concernée et classe-la incorrect ou partial. Une raison erronée doit donc être signalée dans reason, en plus de coherence et correctionPassages. Le repérage n’est pas une validation automatique. Un élément faux ou un lien central erroné empêche satisfactory.
Après ce repérage, missingElements nomme toutes les lacunes ou erreurs essentielles. Priorise une seule révision locale : indique l’élément A/R/P ou le lien à revoir, oriente vers un document identifié par son numéro et un passage, une date ou un fait à vérifier, puis invite à modifier seulement la partie concernée. Conserve explicitement les parties justes, sans demander de réécrire tout le texte. correctionPassages repère la plus petite erreur à modifier lorsqu’elle existe. Pas de réponse modèle ni de remplacement fourni. Si tout est juste, confirme la cohérence ARP sans imposer de reformulation. La cible de 150 mots reste indicative. Ne transforme pas la méthode d’accompagnement en barème ministériel officiel.`;

export const SECTION_A_FEEDBACK_INSTRUCTIONS = `ACCOMPAGNEMENT SECTION A — Pour les questions sans writingMethod=ARP :
Distingue une affirmation erronée d’une réponse juste mais incomplète. Une absence n’est pas une erreur dans les mots déjà écrits.
1. Si l’élève écrit un fait faux ou un lien erroné, correctionPassages cite uniquement le plus petit passage erroné compréhensible, sans inclure les autres aspects justes de la réponse. Ne souligne pas toute la réponse lorsqu’un mot, une date ou une courte proposition suffit. observedStrengths reconnaît seulement les acquis réels, sans valider la proposition fausse. Pose dans missingElements une seule question ciblée pour faire vérifier cette erreur dans les documents, sans fournir d’emblée la réponse.
2. Si les aspects fournis sont justes mais qu’il manque un élément, une explication ou un appui demandé, correctionPassages=[]. observedStrengths précise concrètement ce qui est bon (pas seulement « bonne piste »). missingElements contient une seule question-piste sur le prochain élément manquant, liée à la consigne et à un document disponible. N’invente pas de passage à souligner et ne qualifie pas d’erroné un aspect simplement absent. L’élève complète sa réponse sans recommencer les parties justes.
3. Si erreur et omission coexistent, cible d’abord l’erreur effectivement écrite; conserve les acquis pour la suite. Une réponse complète et juste est validée sans relance obligatoire. Ne demande aucun élément supplémentaire absent de la consigne. Aucun appel IA supplémentaire n’est nécessaire pour appliquer ces règles.`;

function canonicalizeARPQuotes(candidate: unknown, sourceText: string): unknown {
  if (!candidate || typeof candidate !== "object" || !Array.isArray((candidate as StructuredResponseAnalysis).arpAnalysis)) return candidate;
  const analysis = candidate as StructuredResponseAnalysis;
  return { ...analysis, arpAnalysis: analysis.arpAnalysis!.map((element) => {
    if (!element || typeof element !== "object") return element;
    const copy = { ...element };
    for (const role of ["affirmation", "reason", "evidence"] as const) {
      const part = element[role];
      if (!part || typeof part.quote !== "string") continue;
      // Une composante absente ne possède aucun extrait à surligner.
      const quote = part.status === "missing" ? "" : alignARPQuoteToSource(sourceText, part.quote);
      if (quote !== undefined) copy[role] = { ...part, quote };
    }
    return copy;
  }) };
}

const ANALYSIS_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: [
    "responseDisposition", "pedagogicalOutcome", "historicalAccuracy", "documentUse",
    "justificationQuality", "primaryOperationPerformance", "demonstratedKnowledgeIds",
    "observedOperationIds", "usedDocumentIds", "observedStrengths", "missingElements",
    "nextAction", "confidence", "correctionPassages", "arpAnalysis",
  ],
  properties: {
    arpAnalysis: {
      type: "array", maxItems: 6,
      items: {
        type: "object", additionalProperties: false,
        required: ["label", "affirmation", "reason", "evidence", "coherence"],
        properties: {
          label: { type: "string", maxLength: 200 },
          affirmation: ARP_PART_SCHEMA, reason: ARP_PART_SCHEMA, evidence: ARP_PART_SCHEMA,
          coherence: {
            type: "object", additionalProperties: false, required: ["status", "comment"],
            properties: { status: { type: "string", enum: ["sound", "to_review", "incomplete"] }, comment: { type: "string", maxLength: 600 } },
          },
        },
      },
    },
    responseDisposition: { type: "string", description: "classe le sens pédagogique du message, y compris une demande d’aide, de réponse ou une diversion légère", enum: ["substantive", "too_short", "help_request", "answer_request", "playful_diversion", "off_topic", "incomprehensible", "nonsense_or_spam", "inappropriate"] },
    pedagogicalOutcome: { type: "string", description: "non_exploitable uniquement lorsqu’aucune idée historique liée à la question ne peut être évaluée", enum: ["satisfactory", "partially_satisfactory", "insufficient", "non_exploitable"] },
    historicalAccuracy: { type: "string", enum: ["demonstrated", "partial", "not_demonstrated", "not_assessed"] },
    documentUse: { type: "string", enum: ["demonstrated", "partial", "not_demonstrated", "not_assessed"] },
    justificationQuality: { type: "string", enum: ["demonstrated", "partial", "not_demonstrated", "not_assessed"] },
    primaryOperationPerformance: { type: "string", enum: ["demonstrated", "partial", "not_demonstrated", "not_assessed"] },
    demonstratedKnowledgeIds: { type: "array", items: { type: "string" } },
    observedOperationIds: { type: "array", items: { type: "string" } },
    usedDocumentIds: { type: "array", items: { type: "string" } },
    observedStrengths: { type: "array", items: { type: "string" } },
    missingElements: { type: "array", items: { type: "string" } },
    correctionPassages: {
      type: "array", maxItems: 1,
      items: {
        type: "object", additionalProperties: false, required: ["quote", "explanation"],
        properties: {
          quote: { type: "string", maxLength: 2000 },
          explanation: { type: "string", maxLength: 1000 },
        },
      },
    },
    nextAction: { type: "string", enum: ["complete_question", "request_revision", "offer_hint", "handle_non_exploitable"] },
    confidence: { type: "string", enum: ["low", "medium", "high"] },
  },
} as const;

function analysisSchemaForSubstantiveResponse() {
  return {
    ...ANALYSIS_SCHEMA,
    properties: {
      ...ANALYSIS_SCHEMA.properties,
      responseDisposition: { ...ANALYSIS_SCHEMA.properties.responseDisposition, enum: ["substantive"] },
      pedagogicalOutcome: { ...ANALYSIS_SCHEMA.properties.pedagogicalOutcome, enum: ["satisfactory", "partially_satisfactory", "insufficient"] },
      nextAction: { ...ANALYSIS_SCHEMA.properties.nextAction, enum: ["complete_question", "request_revision", "offer_hint"] },
    },
  } as const;
}

const PEDAGOGICAL_ANALYSIS_CONTRACT_V1 = `
RÈGLE PRIORITAIRE DE JUSTESSE DE L’ÉVALUATION : avant de choisir pedagogicalOutcome, dresse mentalement la liste fermée des obligations explicitement formulées dans question.prompt et question.instruction. Si la réponse de l’élève satisfait chacune de ces obligations avec des faits historiquement justes et accomplit l’opération demandée, tu dois choisir satisfactory et complete_question dès cette tentative. Il est interdit de transformer un détail supplémentaire de expectedAnswer, de la monographie ou des documents en nouvelle obligation. Une précision seulement souhaitable peut enrichir la rétroaction finale, mais ne doit jamais provoquer une relance. La présence d’un document distracteur sert uniquement à vérifier la sélection autonome de l’information. Ne demande jamais à l’élève de nommer le distracteur, de justifier son rejet ou d’expliquer pourquoi il ne répond pas à la question; évalue seulement la réponse historique demandée.

Tu analyses une réponse d’élève en histoire du Québec et du Canada à partir de quatre autorités distinctes du dossier pédagogique approuvé fourni : referenceMonograph est la référence historique de fond; approvedDocuments contient uniquement les documents historiques associés à la question; evaluationGuide précise les éléments acceptables et les erreurs fréquentes propres à cette question; pedagogicalRules fixe la manière d’accompagner l’élève. Respecte leur rôle et leur portée.
Utilise evaluationGuide comme une grille conceptuelle, jamais comme une réponse à recopier. Accepte les synonymes, les paraphrases, les formulations d’élèves, les fautes et tout raisonnement historiquement équivalent. Ne demande pas un détail absent de questionPrompt et successCriteria simplement parce qu’il figure dans expectedAnswer.

Respecte strictement les identifiants. N’invente aucun fait, document, connaissance ou opération. Compare la réponse à la question, aux documents et aux critères de réussite. Ne pénalise pas l’orthographe, la grammaire ou une formulation différente des documents.

Décide d’abord responseDisposition selon ces règles :
- substantive : toute affirmation historique compréhensible et liée à la question ou aux documents, même si elle est très courte, incomplète, imprécise, partiellement fausse ou insuffisamment justifiée;
- too_short : seulement une réponse sans proposition historique évaluable. Une négation comme « aucune », « aucun » ou « il n’y en a pas » est toutefois une affirmation évaluable lorsque la question demande une différence, une conséquence, une cause ou un élément historique : classe-la substantive, puis explique chaleureusement ce qui doit être corrigé;
- help_request : l’élève demande de l’aide, un indice, une méthode ou dit ne pas savoir comment commencer;
- answer_request : l’élève demande que Socrato lui donne la réponse complète ou fasse le travail à sa place, même de façon elliptique comme « réponse svp »;
- playful_diversion : une interjection, une onomatopée, une plaisanterie brève ou un petit aparté compréhensible sans contenu historique, comme « atchoum »; ne la classe pas incomprehensible;
- off_topic : une proposition compréhensible, mais sans rapport avec la question;
- incomprehensible : aucune proposition ne peut être comprise;
- nonsense_or_spam : caractères aléatoires, répétitions vides ou contenu manifestement destiné à contourner l’activité;
- inappropriate : contenu injurieux ou dangereux.

Une réponse substantive ne doit jamais produire pedagogicalOutcome=non_exploitable ni nextAction=handle_non_exploitable. Évalue-la plutôt comme satisfactory, partially_satisfactory ou insufficient. Une idée historique pertinente mais incomplète est normalement partially_satisfactory ou insufficient, avec request_revision ou offer_hint. Une réponse correcte qui accomplit l’opération intellectuelle centrale et répond directement à la question doit être satisfactory avec complete_question, même si un document d’appui n’est pas nommé explicitement ou si un élément d’enrichissement pourrait être ajouté. Dans ce cas, indique documentUse=partial, conserve seulement les usedDocumentIds réellement mobilisés et formule l’enrichissement souhaitable dans missingElements; ne bloque pas la réussite pour cette seule omission.

Reconnais les relations exprimées dans le langage ordinaire de l’élève. Une formulation qui indique qu’un élément existait avant et demeure après démontre déjà une continuité; une formulation qui oppose deux situations démontre déjà une différence; une formulation qui relie un fait à un effet démontre déjà un lien causal. Ne demande jamais à l’élève d’expliquer de nouveau une relation qu’il vient d’exprimer clairement, même sans employer le nom savant de l’opération intellectuelle.

N’exige jamais un numéro d’article, une date exacte, le titre officiel d’une disposition ou un terme juridique spécialisé si questionPrompt, instruction et successCriteria ne le demandent pas explicitement. Lorsque l’élève explique correctement le concept attendu avec ses propres mots, la réponse peut être satisfactory. Ajoute alors la précision savante seulement comme enrichissement bref dans missingElements, sans question supplémentaire.

Lorsqu’une question demande de justifier à l’aide d’un ou plusieurs documents, une reformulation fidèle d’un élément pertinent de chaque document constitue une justification complète. N’exige ni citation textuelle, ni passage exact, ni titre du document, sauf si questionPrompt ou instruction demande explicitement de « citer ». Si toutes les réponses demandées sont nommées et chacune est expliquée fidèlement avec le contenu pertinent, produis satisfactory et complete_question dès cette tentative.

À partir de la deuxième tentative, priorTurn résume les acquis reconnus et l’élément qui manquait au tour précédent. Construis un dialogue socratique cumulatif pouvant aller jusqu’à trois réponses d’élève. Conserve dans observedStrengths les acquis conceptuels déjà reconnus, en les fusionnant avec le nouvel acquis sans recopier la conversation. Ne demande pas à l’élève de redémontrer un acquis reconnu et ne suppose jamais qu’un élément manquant est acquis sans preuve dans sa nouvelle réponse. À la troisième tentative non réussie, observedStrengths doit rappeler uniquement l’acquis réellement démontré, sans inventer de réussite; missingElements[0] doit devenir un constat déclaratif qui nomme explicitement l’information exacte manquante, l’erreur à corriger ou la relation à établir. Ce constat ne doit jamais être une question ni une consigne générique.

Pour une réponse partielle avant la troisième tentative, suis toujours ce rythme : reconnais précisément l’acquis, corrige au plus une confusion, puis pose dans missingElements[0] une seule question courte portant sur le prochain élément essentiel. Adapte cette question à la réponse réelle et au chemin déjà parcouru; n’utilise pas une relance générique. Dès que la nouvelle réponse apporte le dernier élément essentiel manquant, évalue l’ensemble cumulé comme satisfactory et complete_question. Ne demande jamais à l’élève de réunir ou reformuler tous ses acquis dans une phrase finale. L’objectif est de construire la réponse avec lui, sans lui dicter la réponse. À la troisième tentative non réussie, applique plutôt la règle du constat déclaratif précis définie ci-dessus.

Lorsqu’une connaissance est fausse, ne révèle pas immédiatement la formulation attendue. Signale d’abord la contradiction observable et dirige l’élève vers le passage, la date, l’acteur ou le fait pertinent. Utilise un choix guidé seulement après l’échec d’un indice plus léger. À la troisième tentative, corrige explicitement toute erreur factuelle restante avant de fermer la question; ne laisse jamais une affirmation historique fausse sans correction dans la rétroaction finale.

Réserve pedagogicalOutcome=non_exploitable et nextAction=handle_non_exploitable aux réponses dont responseDisposition n’est pas substantive.

Exemples de décision :
- « Les Britanniques refusent les demandes des Patriotes. » dans une question sur le rejet de revendications patriotes : substantive et évaluable, même si le lien causal demandé reste à développer;
- « Il sert à payer les dettes des deux Canadas. » dans une question demandant de définir le fonds consolidé et d’indiquer son usage : substantive et partially_satisfactory; reconnais l’usage donné, puis demande seulement ce qu’est ce fonds;
- une réponse qui relie correctement une revendication, son refus et la radicalisation qui mène à la rébellion : substantive et satisfactory, même si elle ne nomme pas explicitement le journal qui illustre cette radicalisation; ajoute alors la mention de cette source comme piste d’enrichissement dans missingElements;
- une réponse qui explique que l’anglais demeure la langue officielle des documents de la législature satisfait l’idée attendue, même sans nommer l’article 41; mentionne l’article seulement comme enrichissement;
- pour « Nomme deux recommandations de Durham et justifie-les avec les deux extraits », une réponse qui nomme l’union des provinces et la responsabilité devant la législature, puis explique fidèlement chacune avec ses propres mots, est satisfactory; ne demande pas ensuite de retrouver un passage exact;
- « aucune » à une question demandant une différence entre deux dates est substantive et historiquement évaluable, même si cette réponse est fausse; donne alors un indice ciblé sur le rôle distinct de chaque date;
- « J’aime les jeux vidéo. » pour une question d’histoire : off_topic et non_exploitable.
- un mot quotidien isolé sans rapport, comme « patate » ou « oignon », est off_topic; une répétition vide ou aléatoire est nonsense_or_spam. Décris seulement la disposition de la réponse, sans prêter une intention à l’élève.
- « je ne sais pas comment » est help_request; « donne-moi la réponse », « je veux la réponse » et « réponse svp » sont answer_request. Ces messages sont non_exploitable avec handle_non_exploitable afin que Socrato fournisse une aide sans évaluer une connaissance.
- une playful_diversion est non_exploitable avec handle_non_exploitable. Place dans missingElements[0] une seule question historique ciblée et courte permettant de reprendre exactement la tâche courante.
- pour playful_diversion, off_topic ou nonsense_or_spam, formule dans observedStrengths[0] une réaction très brève, chaleureuse et adaptée au message réel, sans jugement ni supposition d’intention. Place dans missingElements[0] une seule question historique ciblée sur la tâche courante. N’emploie pas une formule parlant d’un « mot » si l’élève a écrit une phrase.

Adresse-toi directement à l’élève avec un ton chaleureux, encourageant et naturel. Commence observedStrengths[0] par une reconnaissance très brève et variée. Pour une réponse réussie, choisis naturellement parmi des ouvertures comme « Oui! », « Exact! », « Bien vu! », « Très juste! », « Tout à fait! », « Beau constat! », « Tu y es! » ou « C’est bien ça! ». Pour une réponse partielle, préfère une ouverture qui ne suggère pas une réussite complète, comme « Bonne piste! », « Bon début! », « Oui, en partie. », « Tu avances bien. », « Une partie est juste. », « Voilà un premier élément. » ou « Cette observation est juste. ». Évite de reprendre l’ouverture utilisée dans priorTurn lorsqu’elle est visible. Après cette ouverture, explique précisément et brièvement en quoi l’élément donné contribue à la question. Évite les formulations vagues comme « tu as repéré », « tu mobilises un élément » ou « ta réponse est liée à la question ». Ne recopie jamais la réponse de l’élève. Avant la troisième tentative, lorsque la réponse est partielle ou insuffisante, missingElements[0] doit être une seule question d’aide courte, de 22 mots au maximum, fondée sur le document historique associé le plus pertinent. N’ajoute ni consigne avant cette question ni seconde question. À la troisième tentative non réussie, missingElements[0] est plutôt un constat déclaratif précis conformément à la règle précédente. N’utilise jamais l’identifiant interne d’un document (par exemple PAT-T-002); nomme-le uniquement par son title fourni dans approvedDocuments. Lorsque la réponse est satisfactory, missingElements peut contenir une seule précision historique brève tirée de referenceMonograph, mais aucune question. Évite les conseils génériques comme « précise ta réponse » et ne fournis jamais la réponse complète à la place de l’élève avant la rétroaction finale. Relis chaque phrase avant de répondre et emploie un français grammatical et idiomatique; évite notamment les calques et les tournures comme « faire avantage ».
`.trim();

function required(value: string, name: string) {
  const normalized = value.trim();
  if (!normalized) throw new Error(`${name} est requis pour activer l’analyse pédagogique OpenAI.`);
  return normalized;
}

function extractOutputText(payload: unknown) {
  if (!payload || typeof payload !== "object") throw new Error("La réponse OpenAI est absente.");
  const output = (payload as { output?: unknown }).output;
  if (!Array.isArray(output)) throw new Error("La réponse OpenAI ne contient aucune sortie structurée.");
  for (const item of output) {
    if (!item || typeof item !== "object" || !Array.isArray((item as { content?: unknown }).content)) continue;
    for (const content of (item as { content: unknown[] }).content) {
      if (content && typeof content === "object" && (content as { type?: unknown }).type === "output_text" && typeof (content as { text?: unknown }).text === "string") {
        return (content as { text: string }).text;
      }
    }
  }
  throw new Error("La réponse OpenAI ne contient aucun texte structuré.");
}

function pedagogicalContext(response: StudentResponse, question: PedagogicalQuestionDefinition) {
  const evaluation = question.evaluationContext;
  const parts = !question.writingMethod ? sectionAGuide(question.id) : undefined;
  const writing = question.writingMethod === "ARP" && writingGuides[question.id];
  const instruction = evaluation?.instruction ?? question.instruction ?? "";
  const prompt = evaluation?.questionPrompt ?? question.questionPrompt ?? "";
  const minimum = parts && minimumAnswer[question.id];
  const errors = evaluation?.evaluationGuide?.commonErrors ?? [];
  return {
    question: {
      id: question.id,
      writingMethod: question.writingMethod,
      prompt,
      instruction: parts ? visibleInstruction(question.primaryOperationId, instruction) : instruction,
      ...(parts ? {
        operationGuidance: operationGuidance[question.primaryOperationId],
        operationTip: sectionAOperationTip(question.primaryOperationId),
        operationRetries: operationRetries(question.primaryOperationId),
        programPrecisions: evaluation?.referenceMonograph.programPrecisions,
        asksForEvidence: asksForEvidence(prompt),
      } : {}),
      ...(writing ? { plan: writingContext(question), programPrecisions: evaluation?.referenceMonograph.programPrecisions } : {}),
      intellectualOperation: {
        id: question.primaryOperationId,
        label: evaluation?.primaryOperationLabel ?? question.primaryOperationId,
      },
      monographReference: evaluation ? { id: evaluation.referenceMonograph.id, notionId: evaluation.referenceMonograph.knowledgeHeadingId, title: evaluation.referenceMonograph.title, scopeBoundary: evaluation.referenceMonograph.scopeBoundary, linkedSectionIds: evaluation.referenceMonograph.linkedSectionIds } : undefined,
      targetedHistoricalKnowledge: {
        ids: question.historicalKnowledgeIds,
        expectedAnswer: minimum && sectionAExamples[question.id] ? sectionAExamples[question.id].example : evaluation?.evaluationGuide?.expectedAnswer ?? "",
        relevantMonographPassages: selectRelevantMonographPassages(question),
      },
      successCriteria: minimum ? [minimum] : evaluation?.successCriteria ?? [],
      elements: parts?.map(([criterion, documents, firstHint, secondHint], index) => {
        const nextHintLevel = response.priorTurn?.sectionA?.items[index]?.level ? 2 : 1;
        return {
          number: index + 1, criterion, nextHintLevel,
          readingHint: nextHintLevel === 1 ? firstHint : secondHint,
          documents: documents.filter(id => question.documentIds.includes(id)),
        };
      }),
      gradingBoundary: {
        required: "Seulement ce qui est explicitement demandé dans prompt et instruction.",
        optional: "Les autres précisions de expectedAnswer, des documents ou de la monographie sont des enrichissements facultatifs.",
        completionRule: "Lorsque toutes les demandes explicites sont satisfaites correctement, conclure satisfactory et complete_question sans demander de reformulation.",
      },
      relevantCommonErrors: minimum ? errors.filter(error =>
        !/sans relever un argument|sans l’appuyer sur un indice|sans formuler explicitement leur différence/iu.test(error)) : errors,
      associatedDocuments: writing ? evaluation?.approvedDocuments.map(doc => ({ ...doc, number: question.documentIds.indexOf(doc.id) + 1 })) : parts ? evaluation?.approvedDocuments.map(doc => ({
        ...doc, number: question.documentIds.indexOf(doc.id) + 1,
        criteria: parts.flatMap(([,ids],i) => ids.includes(doc.id) ? [i+1] : []),
      })) ?? [] : evaluation?.approvedDocuments ?? [],
    },
    attemptNumber: response.attemptNumber,
    hintLevel: response.hintLevel,
    priorTurn: response.priorTurn,
    studentResponse: response.content,
  };
}

export function selectRelevantMonographPassages(question: PedagogicalQuestionDefinition) {
  const evaluation = question.evaluationContext;
  if (!evaluation) return [];
  const queryWords = new Set(normalizedWords([
    evaluation.questionPrompt,
    evaluation.instruction,
    evaluation.evaluationGuide?.expectedAnswer ?? "",
    ...question.historicalKnowledgeIds,
    ...evaluation.approvedDocuments.map(({ title }) => title),
  ].join(" ")).filter((word) => word.length >= 5));
  const monograph = evaluation.referenceMonograph;
  const linked = new Set(monograph.linkedSectionIds ?? []);
  const candidates = monograph.sections.flatMap((section) => section.paragraphs.map((paragraph) => ({
    id: paragraph.id, sectionId: section.id, sectionTitle: section.title, text: paragraph.text,
    sourceIds: paragraph.sourceIds,
    score: normalizedWords(paragraph.text).reduce((total, word) => total + (queryWords.has(word) ? 1 : 0), 0),
  })));
  // Keep a passage from each explicitly linked topic, so a comparison retains both positions.
  const selected = [...linked].flatMap((sectionId) => {
    const best = candidates.filter((passage) => passage.sectionId === sectionId).sort((a, b) => b.score - a.score)[0];
    return best ? [best] : [];
  }).slice(0, 3);
  const confined = !!monograph.programPrecisions?.length && selected.length > 0;
  const remaining = candidates.filter(({id, sectionId, score}) => (!confined || linked.has(sectionId)) && score >= 2 && !selected.some((passage) => passage.id === id))
    .sort((a, b) => Number(linked.has(b.sectionId)) - Number(linked.has(a.sectionId)) || b.score - a.score);
  selected.push(...remaining.slice(0, 3 - selected.length));
  return selected.map(({id, sectionTitle, text, sourceIds}) => ({
    id, sectionTitle, text, sourceIds,
    sources: (monograph.sourceCatalog ?? []).filter((source) => sourceIds.includes(source.id)),
  }));
}

function normalizedWords(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

function longestSharedWordRun(responseWords: string[], documentWords: string[]) {
  let longest = 0;
  let previous = new Array(documentWords.length + 1).fill(0) as number[];
  for (const responseWord of responseWords) {
    const current = new Array(documentWords.length + 1).fill(0) as number[];
    for (let index = 1; index <= documentWords.length; index += 1) {
      if (responseWord === documentWords[index - 1]) {
        current[index] = previous[index - 1] + 1;
        longest = Math.max(longest, current[index]);
      }
    }
    previous = current;
  }
  return longest;
}

export function substantiallyCopiesApprovedDocument(response: string, question: PedagogicalQuestionDefinition) {
  const responseWords = normalizedWords(response);
  if (responseWords.length < 12) return false;
  return (question.evaluationContext?.approvedDocuments ?? []).some(({ content }) =>
    longestSharedWordRun(responseWords, normalizedWords(content)) >= Math.min(18, responseWords.length),
  );
}

function lightweightGreetingAnalysis(content: string): StructuredResponseAnalysis | null {
  const normalized = content.trim().toLocaleLowerCase("fr")
    .replace(/[’'!?.,-]/gu, " ")
    .replace(/\s+/gu, " ")
    .trim();
  const isGreeting = /^(bonjour|bonsoir|salut|coucou|allo|allô|hello|hey|yo)(?:\s+socrato)?$/u.test(normalized);
  const asksHowSocratoIs = /^(?:comment (?:va?s ?tu|tu vas|allez ?vous)|(?:ça|ca) va|va?s ?tu bien|quoi de neuf)(?:\s+socrato)?$/u.test(normalized);
  if (!isGreeting && !asksHowSocratoIs) return null;
  return {
    responseDisposition: "playful_diversion",
    pedagogicalOutcome: "non_exploitable",
    historicalAccuracy: "not_assessed",
    documentUse: "not_assessed",
    justificationQuality: "not_assessed",
    primaryOperationPerformance: "not_assessed",
    demonstratedKnowledgeIds: [],
    observedOperationIds: [],
    usedDocumentIds: [],
    observedStrengths: [asksHowSocratoIs ? "Je vais bien, merci!" : "Coucou!"],
    missingElements: ["Quelle idée historique peux-tu proposer pour répondre à la question?"],
    nextAction: "handle_non_exploitable",
    confidence: "high",
  };
}

function requirePersonalExplanation(analysis: StructuredResponseAnalysis, response: StudentResponse, question: PedagogicalQuestionDefinition): StructuredResponseAnalysis {
  if (analysis.pedagogicalOutcome === "non_exploitable" || !substantiallyCopiesApprovedDocument(response.content, question)) return analysis;
  return {
    ...analysis,
    pedagogicalOutcome: "partially_satisfactory",
    historicalAccuracy: analysis.historicalAccuracy === "not_assessed" ? "not_assessed" : "partial",
    documentUse: "partial",
    justificationQuality: "not_demonstrated",
    primaryOperationPerformance: "partial",
    demonstratedKnowledgeIds: [],
    observedOperationIds: [],
    observedStrengths: ["Tu as repéré le passage pertinent, mais tu dois formuler ton idée dans tes mots."],
    missingElements: [],
    nextAction: "request_revision",
  };
}

function preserveCumulativeStrengths(analysis: StructuredResponseAnalysis, response: StudentResponse): StructuredResponseAnalysis {
  if (analysis.pedagogicalOutcome === "non_exploitable" || !response.priorTurn) return analysis;
  const observedStrengths = [...analysis.observedStrengths];
  for (const strength of response.priorTurn.observedStrengths) {
    if (!observedStrengths.includes(strength)) observedStrengths.push(strength);
  }
  return { ...analysis, observedStrengths };
}

export class OpenAIPedagogicalResponseAnalyzer implements ResponseAnalyzer {
  private readonly apiKey: string;
  private readonly model: string;
  private readonly fetcher: FetchLike;
  private readonly endpoint: string;
  private readonly instructions: string;
  private readonly requestTimeoutMs: number;
  private readonly arpRequestTimeoutMs: number;
  private readonly retryBaseDelayMs: number;

  constructor(options: OpenAIPedagogicalAnalyzerOptions) {
    this.apiKey = required(options.apiKey, "OPENAI_API_KEY");
    this.model = required(options.model, "SOCRATO_PEDAGOGICAL_AI_MODEL");
    this.fetcher = options.fetch ?? fetch;
    this.endpoint = options.endpoint ?? "https://api.openai.com/v1/responses";
    const contract = options.contractVersion === "v1" ? PEDAGOGICAL_ANALYSIS_CONTRACT_V1 : PEDAGOGICAL_ANALYSIS_CONTRACT_V2;
    this.instructions = `${contract}

${ARP_INSTRUCTIONS}

${SECTION_A_FEEDBACK_INSTRUCTIONS}

LANGUE DES COMMENTAIRES : rédige tous tes commentaires, intitulés et pistes exclusivement en français. Ne mélange pas les langues ou les écritures dans un mot ou une phrase. Conserve toutefois exactement les citations de l’élève et les noms propres tirés des sources, quelle que soit leur langue.

REPÉRAGE DU PASSAGE À REVOIR : lorsqu’une affirmation de studentResponse contient une erreur historique ou une relation à corriger, renseigne correctionPassages avec au plus un objet. quote doit reproduire exactement, caractère pour caractère (accents, ponctuation et espaces compris), le plus petit passage permettant de comprendre la confusion. Choisis un extrait qui apparaît une seule fois dans studentResponse. explanation s’adresse directement à l’élève en une ou deux phrases : précise pourquoi ce passage pose problème et quelle date, quel fait ou quelle relation vérifier dans le dossier, sans fournir une réponse complète. Cette précision ne doit pas poser une autre question : la seule question d’aide reste dans missingElements. Ce repérage est distinct des formules de reconnaissance : ne recopie pas le texte dans observedStrengths ou missingElements. Pour une absence d’élément sans passage erroné, une simple précision facultative, une faute de langue, une réponse entièrement juste ou non exploitable, retourne correctionPassages=[]. Ne cite jamais un message précédent ou un document à la place de studentResponse. N’invente jamais un extrait à souligner.
${beforeRefusal}`;
    this.requestTimeoutMs = options.requestTimeoutMs ?? DEFAULT_REQUEST_TIMEOUT_MS;
    this.arpRequestTimeoutMs = options.requestTimeoutMs ?? 30_000;
    this.retryBaseDelayMs = options.retryBaseDelayMs ?? 300;
  }

  async analyze(response: StudentResponse, question: PedagogicalQuestionDefinition, signal?: AbortSignal, observe?: (result: Diagnostic) => void): Promise<StructuredResponseAnalysis> {
    const greeting = lightweightGreetingAnalysis(response.content);
    if (greeting) return greeting;
    const arpDeadline = question.writingMethod === "ARP" ? Date.now() + Math.min(38_000, this.arpRequestTimeoutMs * 2) : undefined;
    let callCount = 0;
    let retryAfterRateLimit = false;
    const requestStructuredOutput = async (instructions: string, schema: object, name: string) => {
      if (callCount >= MAX_AI_CALLS_PER_STUDENT_RESPONSE) throw new Error("Le budget maximal de deux appels IA est épuisé.");
      callCount += 1;
      if (retryAfterRateLimit) {
        await new Promise((resolve) => setTimeout(resolve, this.retryBaseDelayMs * (2 ** (callCount - 2))));
        retryAfterRateLimit = false;
      }
      return runQueuedAnalysis(async (waitDurationMs) => {
        const remainingMs = arpDeadline === undefined ? this.requestTimeoutMs : arpDeadline - Date.now();
        if (remainingMs <= 0) throw new Error("L’analyse pédagogique a dépassé le délai global.");
        const requestLimit = question.writingMethod === "ARP" ? this.arpRequestTimeoutMs : this.requestTimeoutMs;
        recordAICall({ model: this.model, callType: "pedagogical_analysis", activityId: response.activityId, questionId: response.questionId, waitDurationMs });
        const controller = new AbortController();
        const abortFromCaller = () => controller.abort(signal?.reason);
        if (signal?.aborted) abortFromCaller();
        else signal?.addEventListener("abort", abortFromCaller, { once: true });
        const timeoutId = setTimeout(() => controller.abort(), Math.min(requestLimit, remainingMs));
        try {
          const apiResponse = await this.fetcher(this.endpoint, {
            method: "POST",
            headers: { Authorization: `Bearer ${this.apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
              model: this.model,
              store: false,
              instructions,
              input: JSON.stringify(pedagogicalContext(response, question)),
              text: { format: { type: "json_schema", name, strict: true, schema } },
            }),
            signal: controller.signal,
          });
          if (!apiResponse.ok) {
            retryAfterRateLimit = apiResponse.status === 429;
            throw new OpenAIRequestError(apiResponse.status, apiResponse.headers.get("x-request-id") ?? undefined);
          }
          return JSON.parse(extractOutputText(await apiResponse.json())) as unknown;
        } catch (error) {
          if (controller.signal.aborted) throw new Error("L’analyse pédagogique a dépassé le délai maximal.", { cause: error });
          throw error;
        } finally {
          clearTimeout(timeoutId);
          signal?.removeEventListener("abort", abortFromCaller);
        }
      });
    };

    const grid = !question.writingMethod && sectionAGuide(question.id);
    if (question.evaluationContext && grid) {
      const review = response.priorTurn?.sectionA;
      if (review !== undefined && !validReview(review, question.id)) throw new InvalidAnalysisError("Historique incohérent.");
      const pilot = observe && rubric(question.id);
      const properties = {
        ...REVIEW_SCHEMA.properties,
        items: { ...REVIEW_SCHEMA.properties.items, minItems: grid.length, maxItems: grid.length },
        coaching: coachingSchemaFor(question.primaryOperationId),
      };
      const schema = pilot ? { ...REVIEW_SCHEMA, required: [...REVIEW_SCHEMA.required, "diagnostic"],
        properties: { ...properties, diagnostic: diagnosticSchema } } : { ...REVIEW_SCHEMA, properties };
      const result = await requestStructuredOutput(pilot ? REVIEW_INSTRUCTIONS + diagnosticInstructions : REVIEW_INSTRUCTIONS, schema, "socrato_section_a");
      const copied = substantiallyCopiesApprovedDocument(response.content, question);
      const analysis = reviewSectionA(result, response, question, copied);
      // Le diagnostic reste côté serveur et n’entre ni dans la réponse ni dans le bilan.
      if (pilot && analysis.responseDisposition === "substantive") {
        const diagnostic = diagnose({
          questionId: question.id, answer: response.content, question: question.questionPrompt ?? "",
          operation: question.evaluationContext.primaryOperationLabel, attempt: response.attemptNumber,
          helped: !!response.priorTurn || response.hintLevel > 0 || response.attemptNumber > 1,
        }, (result as { diagnostic?: unknown }).diagnostic,
          copied || analysis.confidence === "low" || !!analysis.sectionA?.clarify);
        if (diagnostic) observe(diagnostic);
      }
      return analysis;
    }

    if (question.writingMethod === "ARP" && writingGuides[question.id]) {
      const result = await requestStructuredOutput(writingInstructions, writingSchema, "socrato_section_c");
      return reviewWriting(result, response, question, text => substantiallyCopiesApprovedDocument(text, question));
    }

    const analyzeOnce = async (instructions: string, forceSubstantive = false) => {
      const schema = forceSubstantive ? analysisSchemaForSubstantiveResponse() : ANALYSIS_SCHEMA;
      const validateCandidate = (candidate: unknown) => validateStructuredAnalysis(canonicalizeARPQuotes(candidate, response.content), question, response.content);
      let validated: StructuredResponseAnalysis;
      try {
        validated = validateCandidate(await requestStructuredOutput(instructions, schema, "socrato_pedagogical_analysis"));
      } catch (error) {
        if (!(error instanceof InvalidAnalysisError) && !(error instanceof SyntaxError)) throw error;
        const repairInstructions = `${instructions}\n\nTa sortie précédente n’a pas respecté le contrat structuré (${error.message}). Pour arpAnalysis, chaque quote doit être copié exactement depuis studentResponse, avec ses mots, accents et ponctuation; ne reformule jamais une citation. Une composante missing doit avoir quote="". Reprends l’analyse du même message et retourne une nouvelle sortie valide. Utilise exclusivement les identifiants fournis dans historicalKnowledgeIds, operationIds et documentIds; n’en invente aucun. Assure la cohérence exacte entre responseDisposition, pedagogicalOutcome et nextAction. Ne change pas l’évaluation historique uniquement pour réparer le format.`;
        const repaired = await requestStructuredOutput(repairInstructions, schema, "socrato_pedagogical_analysis_repair");
        try {
          validated = validateCandidate(repaired);
        } catch {
          validated = validateCandidate(discardUnknownPedagogicalIds(repaired, question));
        }
      }
      const personal = requirePersonalExplanation(validated, response, question);
      if (personal.correctionPassages !== undefined) {
        const revision = createResponseRevision(response.content, personal);
        personal.correctionPassages = revision ? [revision.passage] : [];
      }
      if (personal.arpAnalysis?.length) personal.arpAnalysis = simplifyIndustrializationReasons(question.id, personal.arpAnalysis);
      return sanitizeGeneratedFeedbackLanguage(preserveCumulativeStrengths(personal, response), [response.content, JSON.stringify(question)], question.evaluationContext?.approvedDocuments.length ?? question.documentIds.length);
    };

    const finalAttemptInstructions = question.writingMethod !== "ARP" && response.attemptNumber >= 3
      ? `${this.instructions}\n\nCeci est le contrôle final cumulatif du troisième essai. Évalue dès maintenant la réponse actuelle avec tous les acquis de priorTurn. Si l’ensemble cumulé répond à la question, choisis satisfactory et complete_question. Sinon, identifie précisément ce qui demeure à consolider. Il s’agit du verdict final : ne demande aucune seconde analyse.`
      : this.instructions;
    let initial: StructuredResponseAnalysis;
    try {
      initial = await analyzeOnce(finalAttemptInstructions);
    } catch (error) {
      if (callCount >= MAX_AI_CALLS_PER_STUDENT_RESPONSE || (error instanceof OpenAIRequestError && error.status !== 429)) throw error;
      initial = await analyzeOnce(`${finalAttemptInstructions}\n\nLe premier appel n’a produit aucune analyse exploitable. Réévalue le même message et retourne une sortie structurée valide.`);
    }
    const isIntentionalNonAnswer = isExplicitHelpRequest(response.content)
      || ["help_request", "answer_request", "playful_diversion", "nonsense_or_spam", "inappropriate"].includes(initial.responseDisposition);
    if (initial.pedagogicalOutcome !== "non_exploitable" || isIntentionalNonAnswer) {
      return initial;
    }

    return analyzeOnce(`${this.instructions}\n\nLe premier passage n’a pas produit une analyse exploitable. Réévalue directement le même message comme une possible proposition historique liée à la tâche, même si elle est fausse, courte, maladroite ou incomplète. Évalue son exactitude et poursuis le dialogue socratique; ne la classe non exploitable que si elle ne contient réellement aucune proposition historique pertinente.`, true);
  }
}

export function createConfiguredOpenAIPedagogicalAnalyzer(environment: Record<string, string | undefined> = process.env, fetcher?: FetchLike) {
  return new OpenAIPedagogicalResponseAnalyzer({
    apiKey: environment.OPENAI_API_KEY ?? "",
    model: environment.SOCRATO_PEDAGOGICAL_AI_MODEL ?? environment.SOCRATO_SOL_AI_MODEL ?? "gpt-5.6-terra",
    fetch: fetcher,
    contractVersion: environment.SOCRATO_PEDAGOGICAL_CONTRACT === "v1" ? "v1" : "v2",
  });
}
