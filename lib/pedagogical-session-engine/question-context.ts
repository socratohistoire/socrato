import { writingGuides } from "../pedagogical-reference/section-c-proofs.ts";
import { sectionAReferences } from "../pedagogical-reference/section-a/references.ts";
import { visualReading } from "../pedagogical-reference/section-a/visual-reading.ts";
import { introductoryHints, sectionAGuide } from "../pedagogical-reference/section-a/index.ts";
import { domesticPolicyGuide, DOMESTIC_POLICY_ACCEPTANCE_RULES } from "../pedagogical-reference/domestic-policy-evaluation.ts";
import { firstWorldWarAccompaniment, firstWorldWarHintSequence, FIRST_WORLD_WAR_ACCEPTANCE_RULES } from "../pedagogical-reference/first-world-war-evaluation.ts";
import { britishEmpireAccompaniment, britishEmpireHintSequence, BRITISH_EMPIRE_ACCEPTANCE_RULES } from "../pedagogical-reference/british-empire-evaluation.ts";
import { agricultureAccompaniment, agricultureMonographSections, AGRICULTURE_ACCEPTANCE_RULES } from "../pedagogical-reference/agriculture-evaluation.ts";
import { forestryAccompaniment, forestryMonographSections, FORESTRY_ACCEPTANCE_RULES } from "../pedagogical-reference/forestry-evaluation.ts";
import { industrializationAccompaniment, industrializationMonographSections, INDUSTRIALIZATION_ACCEPTANCE_RULES } from "../pedagogical-reference/industrialization-evaluation.ts";
import { socioculturalAccompaniment, SOCIOCULTURAL_ACCEPTANCE_RULES } from "../pedagogical-reference/sociocultural-evaluation.ts";
import { churchPresenceAccompaniment, CHURCH_PRESENCE_ACCEPTANCE_RULES } from "../pedagogical-reference/church-presence-evaluation.ts";
import { womenRoleAccompaniment, WOMEN_ROLE_ACCEPTANCE_RULES } from "../pedagogical-reference/women-role-evaluation.ts";
import { migrationsAccompaniment, MIGRATIONS_ACCEPTANCE_RULES } from "../pedagogical-reference/migrations-evaluation.ts";
import { nationalPolicyAccompaniment, NATIONAL_POLICY_ACCEPTANCE_RULES } from "../pedagogical-reference/national-policy-evaluation.ts";
import { federalProvincialAccompaniment, FEDERAL_PROVINCIAL_ACCEPTANCE_RULES } from "../pedagogical-reference/federal-provincial-evaluation.ts";
import { aanbAccompaniment, AANB_ACCEPTANCE_RULES } from "../pedagogical-reference/aanb-evaluation.ts";
import { indianAffairsAccompaniment, INDIAN_AFFAIRS_ACCEPTANCE_RULES } from "../pedagogical-reference/indian-affairs-evaluation.ts";
import { colonialEconomyAccompaniment, COLONIAL_ECONOMY_ACCEPTANCE_RULES } from "../pedagogical-reference/colonial-economy-evaluation.ts";
import { responsibleGovernmentAccompaniment, RESPONSIBLE_GOVERNMENT_ACCEPTANCE_RULES } from "../pedagogical-reference/responsible-government-evaluation.ts";
import { acteUnionAccompaniment, ACTE_UNION_ACCEPTANCE_RULES } from "../pedagogical-reference/acte-union-evaluation.ts";
import { URBAN_AREAS_HISTORICAL_RECORD } from "../pedagogical-reference/records/milieux-urbains.ts";
import { SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD } from "../pedagogical-reference/records/second-industrialization.ts";
import { CANADA_1896_1945_HISTORICAL_RECORDS, CANADA_1896_1945_QUESTION_TOPICS } from "../pedagogical-reference/records/canada-1896-1945.ts";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../pedagogical-reference/question-catalog.ts";
import { AGRICULTURE_HISTORICAL_RECORD, FORESTRY_HISTORICAL_RECORD, INDUSTRIALIZATION_HISTORICAL_RECORD } from "../pedagogical-reference/records/economic-transformations.ts";
import { ACTE_UNION_HISTORICAL_RECORD, CATHOLIC_CHURCH_PRESENCE_HISTORICAL_RECORD, COLONIAL_ECONOMY_HISTORICAL_RECORD, INDIAN_AFFAIRS_HISTORICAL_RECORD, MIGRATIONS_HISTORICAL_RECORD, NATIONAL_POLICY_HISTORICAL_RECORD, RESPONSIBLE_GOVERNMENT_HISTORICAL_RECORD, SOCIOCULTURAL_MANIFESTATIONS_HISTORICAL_RECORD, WOMEN_ROLE_HISTORICAL_RECORD } from "../pedagogical-reference/index.ts";
import type { LearningSessionDocument, LearningSessionQuestion } from "../student-learning-session/types.ts";
import { BRITISH_NORTH_AMERICA_ACT_HISTORICAL_RECORD } from "../pedagogical-reference/records/acte-amerique-nord-britannique.ts";
import { FEDERAL_PROVINCIAL_RELATIONS_HISTORICAL_RECORD } from "../pedagogical-reference/records/relations-federales-provinciales.ts";
import type { PedagogicalQuestionDefinition } from "./types.ts";

function documentText(document: LearningSessionDocument) {
  const content = document.content;
  if (content.kind === "historical_excerpt") return content.excerpt;
  if (document.id === "AANB-D-002" && content.kind === "historical_image") return [content.alt, content.description].filter(Boolean).join("\n");
  if (document.id === "RFP-I-004" && content.kind === "historical_image") return [content.description, "Observations de l’image : Macdonald porte Riel sur ses épaules, avec un pied sur chacun de deux chevaux qui vont dans des directions différentes. Les chevaux portent les inscriptions English Influence et French Influence, traduites dans l’image par Influence anglaise et Influence française. Macdonald tente de garder son équilibre."].filter(Boolean).join("\n");
  if (["FOR-I-001", "FOR-I-003", "FOR-VILLAGES-MAP"].includes(document.id) && content.kind === "historical_image") return [content.alt, content.description, content.visibleCaption].filter(Boolean).join("\n");
  if (["AGR-I-001", "AGR-I-002", "EMPIRE-CARTE-1914"].includes(document.id) && content.kind === "historical_image") return [content.alt, content.description].filter(Boolean).join("\n");
  if (document.id === "IND-HOUSING-MCDOUGALL" && content.kind === "historical_image") return [content.alt, content.description].filter(Boolean).join("\n");
  if (document.id === "RFP-I-002" && content.kind === "historical_image") return [content.alt, content.description, content.visibleCaption].filter(Boolean).join("\n");
  if (document.id.startsWith("PGM-") && content.kind === "historical_image") return [content.alt, content.description, content.visibleCaption].filter(Boolean).join("\n");
  if (content.kind === "historical_image") return [content.description || content.alt, content.visibleCaption, content.visibleCaptionNote].filter(Boolean).join("\n");
  if (content.kind === "historical_comparison_chart") return [content.chart.title, `Unité : ${content.chart.unitLabel}`, ...content.chart.items.map(item => `${item.label} : ${item.displayValue}`)].join("\n");
  if (content.kind === "historical_timeline") return content.entries.map(({ date, title, description }) => `${date} — ${title}: ${description}`).join("\n");
  if (content.kind === "population_table") return content.rows.map(({ region, population, representatives }) => `${region}: population ${population}; représentants ${representatives}`).join("\n");
  if (content.kind === "comparison_table") return [
    content.caption, content.headers.join(" — "),
    ...content.rows.map(row => {
      const data = "secondValue" in row
        ? `${content.headers[1]} = ${row.value}, ${content.headers[2]} = ${row.secondValue}`
        : row.value;
      return `${row.label}: ${data}`;
    }),
  ].join("\n");
  if (document.id === "AU-D-001") return "Sous l’Acte d’Union : la Couronne britannique nomme le gouverneur. Le gouverneur représente la Couronne et nomme les conseils. Le Conseil exécutif nommé conseille le gouverneur et administre; il n’est pas encore obligé de conserver la confiance de l’Assemblée. Le Conseil législatif nommé étudie et adopte les projets de loi. L’Assemblée législative élue compte 84 députés : Canada-Ouest, 42; Canada-Est, 42. Elle débat et vote les lois et les taxes. Les électeurs des deux sections choisissent leurs députés.";
  if (content.kind === "political_structure_diagram" && content.period === "gouvernement-responsable") return "Schéma de 1848 : la Couronne agit par le gouvernement britannique, qui recommande la nomination du gouverneur. Le parti majoritaire à l’Assemblée forme le gouvernement; son chef choisit les ministres du Conseil exécutif, que le gouverneur nomme officiellement. Le Conseil exécutif conseille le gouverneur, administre et met les lois en application; il doit conserver la confiance de l’Assemblée élue. Le Conseil législatif nommé et l’Assemblée étudient et adoptent les lois. Les électeurs du Canada-Est et du Canada-Ouest élisent chacun 42 députés. Le gouverneur conserve sa fonction et ses pouvoirs officiels tout en suivant normalement les avis d’un ministère appuyé par les élus.";
  return "Schéma de la structure politique présenté dans l’activité.";
}

// Les supports restent ceux du dossier. Les indications ci-dessous sont réservées au tuteur.
function readingGuide(document: LearningSessionDocument) {
  const { content, id } = document;
  if (content.kind === "historical_image") {
    const [observation, guidance] = visualReading[id] ?? [content.alt, "Ne déduis que ce qui est observable."];
    return { kind: content.kind, observation, guidance,
      caption: [content.visibleCaption, content.visibleCaptionNote].filter(Boolean).join(" ") };
  }
  const guidance = {
    historical_excerpt: "Repère les mots de l’auteur. Distingue son avis, un projet et un fait établi.",
    historical_timeline: "Compare les repères. La succession seule ne démontre pas une cause.",
    political_structure_diagram: "Suis le sens des flèches. Distingue nomination, élection et responsabilité.",
    historical_comparison_chart: "Vérifie unité, période et grandeur. La variation seule ne prouve pas sa cause.",
    population_table: "Compare population et représentation, sans confondre effectifs et proportions.",
    comparison_table: "Lis les intitulés et les unités. Distingue évolution, niveau et rang.",
  }[content.kind];
  return { kind: content.kind, observation: document.typeLabel, guidance };
}

function successCriteria(question: LearningSessionQuestion) {
  const policy = domesticPolicyGuide(question.id);
  if (policy) return [policy.criterion, ...DOMESTIC_POLICY_ACCEPTANCE_RULES];
  const firstWorldWar = firstWorldWarAccompaniment(question.id);
  if (firstWorldWar) return [...firstWorldWar.criteria, ...FIRST_WORLD_WAR_ACCEPTANCE_RULES];
  const britishEmpire = britishEmpireAccompaniment(question.id);
  if (britishEmpire) return [...britishEmpire.criteria, ...BRITISH_EMPIRE_ACCEPTANCE_RULES];
  const agriculture = agricultureAccompaniment(question.id);
  if (agriculture) return [...agriculture.criteria, ...AGRICULTURE_ACCEPTANCE_RULES];
  const forestry = forestryAccompaniment(question.id);
  if (forestry) return [...forestry.criteria, ...FORESTRY_ACCEPTANCE_RULES];
  const industrialization = industrializationAccompaniment(question.id);
  if (industrialization) return [...industrialization.criteria, ...INDUSTRIALIZATION_ACCEPTANCE_RULES];
  const sociocultural = socioculturalAccompaniment(question.id);
  if (sociocultural) return [...sociocultural.criteria, ...SOCIOCULTURAL_ACCEPTANCE_RULES];
  const churchPresence = churchPresenceAccompaniment(question.id);
  if (churchPresence) return [...churchPresence.criteria, ...CHURCH_PRESENCE_ACCEPTANCE_RULES];
  const womenRole = womenRoleAccompaniment(question.id);
  if (womenRole) return [...womenRole.criteria, ...WOMEN_ROLE_ACCEPTANCE_RULES];
  const migrations = migrationsAccompaniment(question.id);
  if (migrations) return [...migrations.criteria, ...MIGRATIONS_ACCEPTANCE_RULES];
  const nationalPolicy = nationalPolicyAccompaniment(question.id);
  if (nationalPolicy) return [...nationalPolicy.criteria, ...NATIONAL_POLICY_ACCEPTANCE_RULES];
  const federalProvincial = federalProvincialAccompaniment(question.id);
  if (federalProvincial) return [...federalProvincial.criteria, ...FEDERAL_PROVINCIAL_ACCEPTANCE_RULES];
  const aanb = aanbAccompaniment(question.id);
  if (aanb) return [...aanb.criteria, ...AANB_ACCEPTANCE_RULES];
  const indianAffairs = indianAffairsAccompaniment(question.id);
  if (indianAffairs) return [...indianAffairs.criteria, ...INDIAN_AFFAIRS_ACCEPTANCE_RULES];
  const colonial = colonialEconomyAccompaniment(question.id);
  if (colonial) return [...colonial.criteria, ...COLONIAL_ECONOMY_ACCEPTANCE_RULES];
  const responsible = responsibleGovernmentAccompaniment(question.id);
  if (responsible) return [...responsible.criteria, ...RESPONSIBLE_GOVERNMENT_ACCEPTANCE_RULES];
  const acteUnion = acteUnionAccompaniment(question.id);
  if (acteUnion) return [...acteUnion.criteria, ...ACTE_UNION_ACCEPTANCE_RULES, ...(question.format === "development-150" ? ["La cible d’environ 150 mots est indicative; évaluer la cohérence des affirmations, raisons et preuves sans imposer trois phrases séparées par élément."] : [])];
  const operation = question.intellectualOperations.find(({ id }) => id === question.primaryOperationId)?.label ?? question.primaryOperationId;
  const criteria = [
    "Répond directement à toutes les parties de la question.",
    "Les faits avancés concordent avec les documents approuvés.",
    `Mobilise correctement l’opération intellectuelle « ${operation} ».`,
  ];
  if (question.requiredDocumentIds?.length) criteria.push("Justifie avec le contenu des documents requis; une reformulation fidèle compte autant qu’une citation et leur titre n’a pas à être nommé.");
  if (question.format === "development-150") criteria.push("Développe une justification cohérente; la cible de longueur demeure indicative.");
  return criteria;
}

function referenceMonograph(notionId: string, questionId: string) {
  // A mixed activity’s notion must not override the question’s canonical reference.
  const canonicalNotion = PEDAGOGICAL_QUESTION_CATALOG.find(({id}) => id === questionId)?.knowledgeHeadingId;
  // L’entrée en guerre comparée utilise le passage sur l’autonomie diplomatique en 1939.
  const guided = sectionAGuide(questionId) ?? writingGuides[questionId];
  const referenceId = !guided ? notionId : questionId === "question:seconde-guerre-mondiale:entree-en-guerre-1914-1939"
    ? "statut-du-canada-dans-l-empire-britannique" : canonicalNotion ?? notionId;
  const canadaRecord = CANADA_1896_1945_HISTORICAL_RECORDS.find(({knowledgeHeadingId}) => knowledgeHeadingId === (guided ? referenceId : canonicalNotion ?? notionId));
  const urbanRecord = (canonicalNotion ?? notionId) === URBAN_AREAS_HISTORICAL_RECORD.knowledgeHeadingId ? URBAN_AREAS_HISTORICAL_RECORD : undefined;
  const secondIndustrializationRecord = (canonicalNotion ?? notionId) === "deuxieme-phase-d-industrialisation" ? SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD : undefined;
  const firstIndustrializationRecord = (canonicalNotion ?? notionId) === "premiere-phase-d-industrialisation" ? INDUSTRIALIZATION_HISTORICAL_RECORD : undefined;
  const forestryRecord = (canonicalNotion ?? notionId) === "industrie-forestiere" ? FORESTRY_HISTORICAL_RECORD : undefined;
  const agricultureRecord = (canonicalNotion ?? notionId) === "exploitations-agricoles" ? AGRICULTURE_HISTORICAL_RECORD : undefined;
  const record = agricultureRecord ?? forestryRecord ?? firstIndustrializationRecord ?? urbanRecord ?? secondIndustrializationRecord ?? canadaRecord ?? (referenceId === "acte-union"
    ? ACTE_UNION_HISTORICAL_RECORD
    : referenceId === "economie-coloniale"
      ? COLONIAL_ECONOMY_HISTORICAL_RECORD
    : referenceId === "gouvernement-responsable"
      ? RESPONSIBLE_GOVERNMENT_HISTORICAL_RECORD
      : referenceId === "affaires-indiennes"
        ? INDIAN_AFFAIRS_HISTORICAL_RECORD
      : referenceId === "acte-de-l-amerique-du-nord-britannique"
        ? BRITISH_NORTH_AMERICA_ACT_HISTORICAL_RECORD
      : referenceId === "relations-federales-provinciales"
        ? FEDERAL_PROVINCIAL_RELATIONS_HISTORICAL_RECORD
      : referenceId === "politique-nationale"
        ? NATIONAL_POLICY_HISTORICAL_RECORD
      : referenceId === "migrations"
        ? MIGRATIONS_HISTORICAL_RECORD
      : referenceId === "presence-de-l-eglise-catholique"
        ? CATHOLIC_CHURCH_PRESENCE_HISTORICAL_RECORD
      : referenceId === "role-des-femmes"
        ? WOMEN_ROLE_HISTORICAL_RECORD
      : referenceId === "manifestations-socioculturelles"
        ? SOCIOCULTURAL_MANIFESTATIONS_HISTORICAL_RECORD
      : referenceId === "exploitations-agricoles"
        ? AGRICULTURE_HISTORICAL_RECORD
      : referenceId === "industrie-forestiere"
        ? FORESTRY_HISTORICAL_RECORD
      : undefined);
  if (!record) throw new Error("Aucune monographie pédagogique n’est configurée pour cette notion.");
  const link = sectionAReferences[questionId] ?? writingGuides[questionId];
  const programPrecisions = link?.precisions.flatMap(order =>
    record.knowledgePrecisions.filter(p => p.officialOrder === order).map(p => p.officialLabel));
  return {
    ...(link ? { programPrecisions } : {}),
    knowledgeHeadingId: record.knowledgeHeadingId,
    linkedSectionIds: [...(link?.sections ?? agricultureMonographSections(questionId) ?? forestryMonographSections(questionId) ?? industrializationMonographSections(questionId) ?? (CANADA_1896_1945_QUESTION_TOPICS[questionId] ?? []).map((topic) => `mono:${record.knowledgeHeadingId}:${topic}`))],
    sourceCatalog: record.sourceCatalog.flatMap(({id, title, url, locator}) => url ? [{id, title, url, locator}] : []),
    id: record.id, title: record.manual.title, scope: record.scope, scopeBoundary: record.manual.scopeBoundary ?? "",
    sections: record.manual.sections.map(({ id, title, paragraphs }) => ({
      id, title,
      paragraphs: paragraphs.map(({ id: paragraphId, text, sourceIds }) => ({ id: paragraphId, text, sourceIds: [...sourceIds] })),
    })),
  };
}

export const PEDAGOGICAL_ANALYSIS_RULES = [
  "Aide l’élève à construire lui-même une réponse historiquement juste sans lui donner immédiatement la réponse complète.",
  "Utilise sa réponse réelle et les acquis des tours précédents pour choisir la prochaine intervention.",
  "Augmente progressivement l’aide : question de recentrage, indice, information pertinente, puis aide plus explicite.",
  "Dis précisément ce qui est juste ou à corriger, avec un ton naturel et sans structure répétitive imposée.",
  "N’invente aucun fait et utilise seulement la monographie et les documents associés à la question.",
  "Une copie substantielle d’un document ne suffit pas : demande une explication avec les mots de l’élève; accepte une courte citation intégrée à son raisonnement.",
] as const;

export function createPedagogicalQuestionDefinition(question: LearningSessionQuestion, notionId: string, notionTitle: string, documents: LearningSessionDocument[]): PedagogicalQuestionDefinition {
  const documentIds = question.documentRelations.map(({ documentId }) => documentId);
  const documentsById = new Map(documents.map((document) => [document.id, document]));
  return {
    id: question.id, notionId, questionPrompt: question.prompt, instruction: question.instruction, primaryOperationId: question.primaryOperationId,
    operationIds: question.intellectualOperations.map(({ id }) => id),
    historicalKnowledgeIds: [...question.historicalKnowledgeIds], documentIds,
    requiredDocumentIds: (question.requiredDocumentIds ?? []).filter((id) => documentIds.includes(id)),
    maxAttempts: question.maxAttempts,
    writingMethod: question.format === "development-150" ? "ARP" : undefined,
    hintSequence: domesticPolicyGuide(question.id)?.hints ?? britishEmpireHintSequence(question.id) ?? firstWorldWarHintSequence(question.id) ?? introductoryHints(question.id, documentIds) ?? { 1: question.localHint, 2: question.localHint },
    evaluationContext: {
      questionPrompt: question.prompt, instruction: question.instruction, notionTitle,
      primaryOperationLabel: question.intellectualOperations.find(({ id }) => id === question.primaryOperationId)?.label ?? question.primaryOperationId,
      successCriteria: successCriteria(question),
      evaluationGuide: question.evaluationGuide ?? { expectedAnswer: question.answerExplanation ?? "", commonErrors: [] },
      referenceMonograph: referenceMonograph(notionId, question.id),
      pedagogicalRules: [...PEDAGOGICAL_ANALYSIS_RULES],
      approvedDocuments: documentIds.flatMap((id) => {
        const document = documentsById.get(id);
        return document ? [{
          id: document.id, title: document.title, typeLabel: document.typeLabel,
          attribution: [document.authorLabel, document.institutionLabel, document.dateLabel, document.sourceLabel].filter(Boolean).join(" · "),
          content: documentText(document),
          ...(sectionAGuide(question.id) || writingGuides[question.id] ? { reading: readingGuide(document) } : {}),
        }] : [];
      }),
    },
  };
}
