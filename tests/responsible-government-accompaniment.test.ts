import test from "node:test";
import { sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import assert from "node:assert/strict";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { responsibleGovernmentAccompaniment } from "../lib/pedagogical-reference/responsible-government-evaluation.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
const catalog = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.knowledgeHeadingId === "gouvernement-responsable");
const session = createCatalogLearningSessionQuestions(catalog.map(q => q.id));
function definition(id: string) {
  const q = session.questions.find(q => q.id === `question:gouvernement-responsable:${id}`)!;
  return createPedagogicalQuestionDefinition(q, "gouvernement-responsable", "Gouvernement responsable", session.documents);
}

test("les onze questions ouvertes transmettent un indice et un seuil adaptés à leur consigne", () => {
  assert.equal(catalog.length, 14);
  const open = session.questions.filter(q => q.type !== "interactive_causal_chain" && !["interactive-timeline", "multiple-choice"].includes(q.format!));
  assert.equal(open.length, 11);
  for (const q of open) {
    const guide = responsibleGovernmentAccompaniment(q.id);
    assert.ok(guide, q.id);
    assert.equal(q.localHint, guide.hint);
    assert.notEqual(q.localHint, q.instruction);
    const def = definition(q.id.split(":").at(-1)!);
    assert.ok(def.evaluationContext!.successCriteria.includes(guide.criteria[0]));
    assert.equal(def.evaluationContext!.evaluationGuide!.expectedAnswer, q.answerExplanation);
    assert.equal(def.writingMethod === "ARP", q.format === "development-150");
  }
  assert.equal(responsibleGovernmentAccompaniment("question:acte-union:short-answer-001"), undefined);
});

test("le schéma de 1848 expose ses faits à l’API et reste distinct du régime de 1841", () => {
  const d = definition("short-answer-003").evaluationContext!.approvedDocuments.find(d => d.id === "GR-D-002")!;
  assert.match(d.content, /gouverneur nomme officiellement/);
  assert.match(d.content, /conserver la confiance de l’Assemblée/);
  assert.doesNotMatch(d.content, /n’est pas encore obligé/);
  const before = definition("short-answer-001").evaluationContext!.approvedDocuments.find(d => d.id === "AU-D-001")!;
  assert.match(before.content, /n’est pas encore obligé de conserver la confiance/);
});

test("la correction ne transforme pas des enrichissements en obligations supplémentaires", () => {
  assert.match(definition("short-answer-003").evaluationContext!.successCriteria.join(" "), /dissolution.*facultatif/);
  assert.match(definition("document-interpretation-003").evaluationContext!.successCriteria.join(" "), /Une seule restriction/);
  assert.match(definition("document-interpretation-002").evaluationContext!.successCriteria.join(" "), /caricature est facultative/);
  assert.match(definition("short-answer-004").evaluationContext!.successCriteria.join(" "), /demander uniquement ce qui demeure/);
});

test("incendie de 1849 : une décision suffit, le récit du lendemain montre le sort du projet sans nommer la décision", () => {
  const q = definition("document-interpretation-001");
  assert.equal(q.primaryOperationId, "causes_and_consequences");
  assert.deepEqual(q.documentIds, ["GR-I-002", "GR-T-016"]);
  assert.equal(sectionAGuide(q.id)?.length, 1);
  assert.match(q.evaluationContext!.successCriteria.join(" "), /Valider immédiatement.*sanction de la loi d’indemnisation/);
  const news = q.evaluationContext!.approvedDocuments.find(doc => doc.id === "GR-T-016")!;
  assert.match(news.content, /26 avril 1849.*indemnisation.*rébellions.*48 projets de loi.*sanction royale.*huées/);
  assert.match(news.content, /pierres\. \[…\].*torches.*Parlement\. \[…\].*crié au feu\. \[…\].*quinze minutes.*en flammes/);
  assert.doesNotMatch(news.content, /pas encore|dissuader/);
  assert.match(q.hintSequence[1], /annonce/);
  assert.match(q.hintSequence[2], /nouvelles lois/);
  const article = session.documents.find(doc => doc.id === "GR-T-016")!;
  assert.equal(article.dateLabel, "22 septembre 1849");
  assert.match(article.sourceLabel!, /Outbreak in Canada/);
  assert.doesNotMatch(news.content, /a signé|a sanctionné|a approuvé|accorde la sanction/);
  const entry = catalog.find(item => item.id === q.id)!;
  assert.deepEqual(entry.sourceIds, ["document-source:GR-I-002", "document-source:GR-T-016"]);
  assert.ok(definition("document-interpretation-002").documentIds.includes("GR-T-004"));
});

test("la caricature de La Fontaine conserve son titre original et affiche sa légende en français", () => {
  const cartoon = session.documents.find(doc => doc.id === "GR-I-006")!;
  assert.match(cartoon.title, /The Man Wot Fired the Parliament House/);
  assert.ok(cartoon.content.kind === "historical_image");
  assert.equal(cartoon.content.visibleCaption, "« L’homme qui a mis le feu au Parlement ! »");
  assert.match(cartoon.content.visibleCaptionNote!, /Rebellion Bill.*projet de loi d’indemnisation/);
});

test("Elgin : le lien causal exige un fait au choix dans l’un des deux documents", () => {
  const context = definition("short-answer-008").evaluationContext!;
  assert.deepEqual(context.approvedDocuments.map(d => d.id), ["GR-T-005", "GR-T-015"]);
  assert.match(context.approvedDocuments[1].content.replace(/\s+/g, " "), /dette.*indemniser.*majorité des députés/);
  assert.doesNotMatch(context.approvedDocuments[1].content, /25 avril|1ᵉʳ mars|5 mai/);
  assert.match(context.approvedDocuments[1].content, /Bas-Canada\. \[…\] Je ne me croyais/);
  assert.match(context.successCriteria.join(" "), /un seul fait précis.*1848.*OU.*1849/);
  assert.equal(sectionAGuide("question:gouvernement-responsable:short-answer-008")?.length, 2);
  assert.match(context.evaluationGuide!.expectedAnswer, /La Fontaine et Baldwin.*loi d’indemnisation/);
  const question = catalog.find(q => q.id.endsWith(":short-answer-008"))!;
  assert.deepEqual(question.sourceIds, ["document-source:GR-T-005", "document-source:GR-T-015"]);
});

test("les liens politiques distinguent double majorité, égalité des sièges et causalité automatique", () => {
  const q = definition("short-answer-005");
  assert.doesNotMatch(q.questionPrompt!, /gouvernement responsable entraîne/);
  assert.match(q.evaluationContext!.successCriteria.join(" "), /non une obligation légale/);
  assert.match(q.evaluationContext!.evaluationGuide!.expectedAnswer, /pas automatiquement/);
});

test("tous les documents associés restent présents et les corrigés objectifs sont cohérents", () => {
  for (const q of catalog) {
    const live = session.questions.find(item => item.id === q.id)!;
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds);
    for (const id of q.historicalDocumentIds) assert.ok(session.documents.find(d => d.id === id), `${q.id}: ${id}`);
  }
  const choice = catalog.find(q => q.format === "multiple-choice")!;
  assert.equal(choice.answerOptions!.filter(o => o.correct).length, 1);
  const timeline = session.questions.find(q => q.format === "interactive-timeline")!.timelineInteraction!;
  assert.deepEqual(timeline.entries.map(e => e.date), ["1841", "1841-1842", "1848", "1849", "1854-1864", "1864"]);
  assert.equal(new Set(timeline.dates).size, 6);
});
