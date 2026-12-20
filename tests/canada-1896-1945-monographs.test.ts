import assert from "node:assert/strict";
import test from "node:test";
import { DOMESTIC_POLICY_HISTORICAL_RECORD, BRITISH_EMPIRE_STATUS_HISTORICAL_RECORD, FIRST_WORLD_WAR_HISTORICAL_RECORD, CANADA_1896_1945_HISTORICAL_RECORDS, CANADA_1896_1945_QUESTION_TOPICS } from "../lib/pedagogical-reference/records/canada-1896-1945.ts";
import { validateHistoricalRecord } from "../lib/pedagogical-reference/historical-record.ts";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { OpenAIPedagogicalResponseAnalyzer, selectRelevantMonographPassages } from "../lib/pedagogical-session-engine/openai-analyzer.ts";

const originalRecords = [DOMESTIC_POLICY_HISTORICAL_RECORD, BRITISH_EMPIRE_STATUS_HISTORICAL_RECORD, FIRST_WORLD_WAR_HISTORICAL_RECORD];
const expectedPrecisions = [
  ["Ère libérale", "Pouvoirs fiscaux", "Minorité franco-catholique", "Gouverne des populations des Premières Nations et de la nation inuite", "Territoire canadien"],
  ["Impérialisme", "Nationalisme canadien-français", "Soutien militaire canadien", "Statut de Westminster"],
  ["Intérêts nationaux européens", "Gouvernement de guerre", "Crise de la conscription", "Effort de guerre des hommes et des femmes", "Rétablissement civil des soldats", "Société des Nations"],
];

test("les trois monographies couvrent chaque précision officielle et chaque paragraphe possède une source", () => {
  for (const [index, record] of originalRecords.entries()) {
    assert.deepEqual(validateHistoricalRecord(record), {});
    assert.deepEqual(record.knowledgePrecisions.map(({officialLabel}) => officialLabel), expectedPrecisions[index]);
    assert.equal(record.status, "ready-for-review");
    const paragraphs = record.manual.sections.flatMap(({paragraphs}) => paragraphs);
    assert.ok(paragraphs.length >= 15);
    const allLinked = new Set(record.knowledgePrecisions.flatMap(({linkedStatementIds}) => linkedStatementIds));
    for (const paragraph of paragraphs) {
      assert.ok(allLinked.has(paragraph.id));
      assert.ok(paragraph.sourceIds.length);
      for (const id of paragraph.sourceIds) assert.ok(record.sourceCatalog.some((source) => source.id === id && source.url && source.locator && source.verificationStatus === "verified"));
    }
    assert.equal(record.approvedAt, null);
  }
});

const notions = new Set(originalRecords.map(({knowledgeHeadingId}) => knowledgeHeadingId));
const approved = PEDAGOGICAL_QUESTION_CATALOG.filter(({knowledgeHeadingId}) => notions.has(knowledgeHeadingId));
function definitionFor(id: string) {
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions.length, 1);
  // Deliberately simulate an activity whose global notion is unrelated.
  return createPedagogicalQuestionDefinition(catalog.questions[0], "acte-union", "Révision personnalisée", catalog.documents);
}

test("toutes les questions des trois notions gardent leur monographie canonique dans une activité mixte", () => {
  assert.equal(approved.length, 24);
  for (const question of approved) {
    const definition = definitionFor(question.id);
    const reference = definition.evaluationContext!.referenceMonograph;
    if (question.format === "development-150") assert.equal(definition.writingMethod, "ARP");
    assert.equal(reference.id, `historical-record:${question.knowledgeHeadingId}`);
    assert.ok(CANADA_1896_1945_QUESTION_TOPICS[question.id]?.length, question.id);
    const passages = selectRelevantMonographPassages(definition);
    assert.ok(passages.length > 0 && passages.length <= 3);
    for (const sectionId of reference.linkedSectionIds!) assert.ok(passages.some(({id}) => id.startsWith(`${sectionId}:`)), `${question.id}: ${sectionId}`);
    for (const passage of passages) assert.ok(passage.sources.length && passage.sources.every(({url, locator}) => url && locator));
    assert.deepEqual(definition.documentIds, question.historicalDocumentIds);
  }
});

test("l’API reçoit les passages, la provenance, le corrigé et les documents de la question réellement traitée", async () => {
  const ids = ["question:politique-interieure-canadienne:inuit-responsabilite-federale-1939", "question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931", "question:transversal:chronology-first-world-war", "question:premiere-guerre-mondiale:developpement-consequences"];
  for (const id of ids) {
    const definition = definitionFor(id);
    let input = "";
    let calls = 0;
    const analyzer = new OpenAIPedagogicalResponseAnalyzer({apiKey: "test", model: "test", fetch: async (_url, init) => {
      calls++;
      const body = JSON.parse(String(init?.body));
      assert.match(body.instructions,/VÉRIFICATION PÉDAGOGIQUE/);
      input = body.input;
      const analysis = {responseDisposition: "substantive", pedagogicalOutcome: "partially_satisfactory", historicalAccuracy: "partial", documentUse: "partial", justificationQuality: "partial", primaryOperationPerformance: "partial", demonstratedKnowledgeIds: [], observedOperationIds: [definition.primaryOperationId], usedDocumentIds: [], observedStrengths: ["Une idée pertinente."], missingElements: ["Quel fait du document appuie ton idée ?"], nextAction: "request_revision", confidence: "medium"};
      const missing = { controle: "manque", status: "missing", quote: "", comment: "Quel fait du dossier appuie ton idée ?", contradiction: false };
      const structured = JSON.parse(String(init?.body)).text.format.name === "socrato_section_c" ? {
        substantive: true, axes: [1,2].map(document => ({document, donnees: [], affirmation: missing, reason: missing, evidence: missing})),
      } : JSON.parse(String(init?.body)).text.format.name !== "socrato_section_a" ? analysis : {
        responseDisposition: "substantive", confidence: "medium", usedDocumentIds: [],
        items: JSON.parse(input).question.elements.map(({number}: {number: number}) => ({
          number, controle: "manque", status: "missing", evidence: "", error: "", revised: false,
        })),
      };
      return new Response(JSON.stringify({output: [{content: [{type: "output_text", text: JSON.stringify(structured)}]}]}), {status: 200});
    }});
    await analyzer.analyze({sessionId: "private-session", activityId: "test", questionId: id, notionId: definition.notionId, primaryOperationId: definition.primaryOperationId, operationIds: definition.operationIds, historicalKnowledgeIds: definition.historicalKnowledgeIds, documentIds: definition.documentIds, attemptNumber: 1, hintLevel: 0, content: "Je propose une explication historique à vérifier."}, definition);
    assert.equal(calls,1);
    const payload = JSON.parse(input);
    if (definition.writingMethod === "ARP") { assert.equal(payload.question.writingMethod, "ARP"); assert.equal(payload.question.monographReference.linkedSectionIds.length, 2); }
    assert.equal(payload.question.monographReference.id, definition.evaluationContext!.referenceMonograph.id);
    assert.ok(payload.question.targetedHistoricalKnowledge.relevantMonographPassages.length);
    assert.equal(payload.question.targetedHistoricalKnowledge.expectedAnswer, definition.evaluationContext!.evaluationGuide!.expectedAnswer);
    assert.deepEqual(payload.question.associatedDocuments.map(({id}: {id: string}) => id), definition.documentIds);
    assert.doesNotMatch(input, /private-session/);
  }
});


test("le dossier de section C contient quatre textes et deux illustrations sans modifier les deux volets ARP", () => {
  const id = "question:premiere-guerre-mondiale:developpement-consequences";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.documents.length, 6);
  assert.equal(catalog.documents.filter(({content}) => content.kind === "historical_image").length, 2);
  assert.equal(catalog.documents.filter(({content}) => content.kind === "historical_excerpt").length, 4);
  for (const doc of catalog.documents) assert.ok(doc.sourceUrls?.length && doc.rightsLabel);
  const definition = definitionFor(id);
  assert.equal(definition.writingMethod, "ARP");
  assert.equal(definition.evaluationContext!.approvedDocuments.length, 6);
  assert.equal(definition.evaluationContext!.referenceMonograph.linkedSectionIds!.length, 2);
});


test("la question normale sur la conscription et les ouvrières relie quatre sources aux deux précisions sans ARP", () => {
  const id = "question:premiere-guerre-mondiale:consequences-conscription-travail-femmes";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions.length, 1);
  assert.equal(catalog.questions[0].format, "document-interpretation");
  assert.equal(catalog.documents.length, 4);
  const excerpts = catalog.documents.filter(({content}) => content.kind === "historical_excerpt");
  assert.equal(excerpts.length, 2);
  for (const {content} of excerpts) {
    if (content.kind === "historical_excerpt") assert.equal(content.excerpt.replaceAll("[…]", "").split(/[.!?]+/).filter((part) => part.trim()).length, content.excerpt.includes("Nous publions ce livre") ? 2 : 3);
  }
  assert.equal(catalog.documents.filter(({content}) => content.kind === "historical_image").length, 2);
  for (const doc of catalog.documents) assert.ok(doc.sourceUrls?.length && doc.rightsLabel);
  const definition = definitionFor(id);
  assert.notEqual(definition.writingMethod, "ARP");
  assert.equal(definition.evaluationContext!.approvedDocuments.length, 4);
  assert.deepEqual(CANADA_1896_1945_QUESTION_TOPICS[id], ["conscription", "effort"]);
  assert.equal(selectRelevantMonographPassages(definition).length >= 2, true);
});


test("identifier la conscription reste une question de section A avec une loi en quatre phrases et une photo", () => {
  const id = "question:premiere-guerre-mondiale:identifier-conscription-1917";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions[0].format, "document-interpretation");
  assert.equal(catalog.questions[0].primaryOperationId, "establish_facts");
  assert.equal(catalog.documents.length, 2);
  const content = catalog.documents[0].content;
  assert.equal(content.kind, "historical_excerpt");
  if (content.kind === "historical_excerpt") assert.equal(content.excerpt.replaceAll("[…]", "").split(/[.!?]+/).filter(part => part.trim()).length, 4);
  const image = catalog.documents[1].content;
  assert.equal(image.kind, "historical_image");
  if (image.kind === "historical_image") {
    assert.match(image.visibleCaption ?? "", /square Victoria/);
    assert.doesNotMatch([image.visibleCaption, image.alt, image.description].join(" "), /oblig|conscription/i);
  }
  const definition = definitionFor(id);
  assert.notEqual(definition.writingMethod, "ARP");
  assert.deepEqual(CANADA_1896_1945_QUESTION_TOPICS[id], ["conscription"]);
  assert.match(definition.evaluationContext!.evaluationGuide!.expectedAnswer, /La conscription/);
});


test("la conséquence de la conscription distingue 1917 des morts de Québec en 1918", () => {
  const id = "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions[0].format, "document-interpretation");
  assert.equal(catalog.questions[0].primaryOperationId, "causes_and_consequences");
  assert.match(catalog.questions[0].prompt, /opposition à la conscription.*population de Québec au printemps 1918/);
  assert.equal(catalog.documents.length, 2);
  assert.ok(catalog.documents.every(doc => doc.dateLabel === "2 avril 1918"));
  const article = catalog.documents[0];
  assert.equal(article.authorLabel, "Norwich Bulletin");
  if (article.content.kind === "historical_excerpt") {
    assert.match(article.content.excerpt, /opposants à la conscription et les militaires/);
    assert.match(article.content.excerpt, /Quatre civils ont été tués/);
    assert.equal(article.content.excerpt.replaceAll("[…]", "").split(/[.!?]+/).filter(part => part.trim()).length, 3);
  }

  const image = catalog.documents[1].content;
  assert.equal(image.kind, "historical_image");
  if (image.kind === "historical_image") {
    assert.doesNotMatch(image.localSrc, /montreal-1917/);
    assert.match(image.visibleCaption ?? "", /bilan établi est de quatre/);
  }
  const definition = definitionFor(id);
  assert.notEqual(definition.writingMethod, "ARP");
  assert.match(definition.evaluationContext!.evaluationGuide!.expectedAnswer, /1er avril 1918/);
  assert.deepEqual(CANADA_1896_1945_QUESTION_TOPICS[id], ["conscription"]);
});

test("les mesures de guerre relient le changement des pouvoirs à la loi et à une photographie d’internement", () => {
  const id = "question:premiere-guerre-mondiale:pouvoirs-mesures-guerre-1914";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions.length, 1);
  assert.equal(catalog.questions[0].format, "document-interpretation");
  assert.equal(catalog.questions[0].primaryOperationId, "changes_and_continuities");
  assert.equal(catalog.documents.length, 2);
  const [law, photograph] = catalog.documents;
  assert.equal(law.dateLabel, "22 août 1914");
  assert.equal(law.content.kind, "historical_excerpt");
  if (law.content.kind === "historical_excerpt") {
    assert.equal(law.content.excerpt.replaceAll("[…]", "").split(/[.!?]+/).filter(part => part.trim()).length, 4);
    assert.match(law.content.excerpt, /ordres et règlements/);
    assert.match(law.content.excerpt, /censure/);
    assert.match(law.content.excerpt, /détention/);
  }
  assert.equal(photograph.dateLabel, "1915");
  assert.equal(photograph.content.kind, "historical_image");
  if (photograph.content.kind === "historical_image") {
    assert.match(photograph.content.localSrc, /castle-mountain-1915/);
    assert.match(photograph.content.visibleCaption ?? "", /NA-3959-2/);
  }
  assert.deepEqual(CANADA_1896_1945_QUESTION_TOPICS[id], ["gouvernement"]);
  const definition = definitionFor(id);
  assert.notEqual(definition.writingMethod, "ARP");
  assert.match(definition.evaluationContext!.evaluationGuide!.expectedAnswer, /pouvoirs exceptionnels/);
});

test("la comparaison du personnel industriel avant et pendant la guerre porte sur un changement", () => {
  const id = "question:premiere-guerre-mondiale:travail-femmes-usines-effort-guerre";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions.length, 1);
  assert.equal(catalog.questions[0].format, "document-interpretation");
  assert.equal(catalog.questions[0].primaryOperationId, "changes_and_continuities");
  assert.match(catalog.questions[0].prompt, /composition de la main-d’œuvre industrielle canadienne/);
  assert.equal(catalog.documents.length, 2);
  for (const doc of catalog.documents) assert.deepEqual(doc.intellectualOperationIds, ["changes_and_continuities"]);
  const [text, visual] = catalog.documents;
  assert.equal(text.content.kind, "historical_excerpt");
  if (text.content.kind === "historical_excerpt") {
    assert.equal(text.content.excerpt.replaceAll("[…]", "").split(/[.!?]+/).filter(part => part.trim()).length, 4);
    assert.match(text.content.excerpt, /fournir des obus au gouvernement britannique/);
    assert.match(text.content.excerpt, /femmes employées dans les usines de munitions/);
    assert.equal(text.dateLabel, "1918");
    assert.equal(text.typeLabel, "Bilan gouvernemental");
  }
  assert.equal(visual.content.kind, "historical_image");
  if (visual.content.kind === "historical_image") {
    assert.doesNotMatch(visual.content.localSrc, /verdun/);
    assert.match(visual.content.visibleCaption ?? "", /usines canadiennes/);
  }
  assert.deepEqual(CANADA_1896_1945_QUESTION_TOPICS[id], ["effort"]);
  const definition = definitionFor(id);
  assert.notEqual(definition.writingMethod, "ARP");
  assert.match(definition.evaluationContext!.evaluationGuide!.expectedAnswer, /plus de femmes dans les usines/);
});

test("les contributions civiles distinguent les secours et les obligations du service militaire", () => {
  const id = "question:premiere-guerre-mondiale:contributions-civiles-effort-guerre";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions.length, 1);
  assert.equal(catalog.questions[0].format, "document-interpretation");
  assert.equal(catalog.questions[0].primaryOperationId, "establish_facts");
  assert.match(catalog.questions[0].prompt, /Indique deux moyens.*les civils canadiens/);
  assert.equal(catalog.documents.length, 2);
  const [text, visual] = catalog.documents;
  assert.equal(text.content.kind, "historical_excerpt");
  if (text.content.kind === "historical_excerpt") {
    assert.equal(text.content.excerpt.replaceAll("[…]", "").split(/[.!?]+/).filter(part => part.trim()).length, 4);
    assert.match(text.content.excerpt, /bénévolement/);
    assert.match(text.content.excerpt, /contributions volontaires/);
    assert.match(text.content.excerpt, /Croix-Rouge/);
  }
  assert.equal(visual.content.kind, "historical_image");
  if (visual.content.kind === "historical_image") {
    assert.doesNotMatch([visual.content.description, visual.content.visibleCaption].join(" "), /prêt|obligations|financement/i);
    assert.equal(visual.content.localSrc, "/historical-documents/pgm-souscrivez-victoire.jpg");
    assert.match(visual.content.alt, /Souscrivez à l’Emprunt de la Victoire/);
    assert.match(visual.content.description, /soldat.*population canadienne/);
  }
  assert.deepEqual(CANADA_1896_1945_QUESTION_TOPICS[id], ["effort"]);
  const definition = definitionFor(id);
  assert.notEqual(definition.writingMethod, "ARP");
  assert.match(definition.evaluationContext!.evaluationGuide!.expectedAnswer, /deux moyens pertinents et distincts/);
});

test("la reconversion des soldats demande un lien causal et conserve les deux documents", () => {
  const id = "question:premiere-guerre-mondiale:difficulte-retour-vie-civile";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions.length, 1);
  assert.equal(catalog.questions[0].format, "document-interpretation");
  assert.equal(catalog.questions[0].primaryOperationId, "causes_and_consequences");
  assert.equal(catalog.documents.length, 2);
  const [text, photograph] = catalog.documents;
  assert.equal(text.dateLabel, "1920");
  assert.equal(text.content.kind, "historical_excerpt");
  if (text.content.kind === "historical_excerpt") {
    assert.equal(text.content.excerpt.replaceAll("[…]", "").split(/[.!?]+/).filter(part => part.trim()).length, 3);
    assert.match(text.content.excerpt, /invalidité/);
    assert.doesNotMatch(text.content.excerpt, /formation|ancien métier/);
    assert.match(text.content.excerpt, /fin des combats en novembre 1918/);
  }
  assert.equal(photograph.dateLabel, "Publiée en 1918");
  assert.equal(photograph.content.kind, "historical_image");
  assert.deepEqual(CANADA_1896_1945_QUESTION_TOPICS[id], ["retablissement"]);
  const definition = definitionFor(id);
  assert.notEqual(definition.writingMethod, "ARP");
  assert.equal(catalog.questions[0].prompt, "Explique pourquoi certains soldats canadiens doivent apprendre un nouveau métier à leur retour de la Première Guerre mondiale.");
  const expected = definition.evaluationContext!.evaluationGuide!.expectedAnswer;
  assert.match(expected, /blessures qui les empêchent de reprendre leur ancien métier/);
  assert.match(expected, /une invalidité, le chômage, le retour massif des soldats ou la formation ne suffit pas/);
  assert.match(definition.hintSequence[2], /formation montrée sur la photo/);
});

test("la création de la SDN exige un lien de causalité entre le coût de la guerre et la recherche de paix", () => {
  const id = "question:premiere-guerre-mondiale:causalite-creation-sdn";
  const catalog = createCatalogLearningSessionQuestions([id]);
  assert.equal(catalog.questions.length, 1);
  assert.equal(catalog.questions[0].format, "document-interpretation");
  assert.equal(catalog.questions[0].primaryOperationId, "causal_connections");
  assert.equal(catalog.documents.length, 3);
  assert.deepEqual(catalog.documents.map(doc => doc.content.kind), ["historical_excerpt", "historical_excerpt", "historical_image"]);
  for (const doc of catalog.documents.slice(0, 2)) {
    if (doc.content.kind === "historical_excerpt") {
      assert.equal(doc.content.excerpt.replaceAll("[…]", "").split(/[.!?]+/).filter(part => part.trim()).length, 4);
    }
  }
  const [speech, pact, photograph] = catalog.documents;
  if (speech.content.kind === "historical_excerpt") {
    assert.match(speech.content.excerpt, /vies humaines/);
    assert.match(speech.content.excerpt, /empêcher.*retour des guerres/);
  }
  if (pact.content.kind === "historical_excerpt") {
    assert.match(pact.content.excerpt, /coopération internationale/);
    assert.match(pact.content.excerpt, /arbitrage/);
  }
  assert.equal(photograph.dateLabel, "novembre 1920");
  assert.deepEqual(CANADA_1896_1945_QUESTION_TOPICS[id], ["sdn"]);
  const definition = definitionFor(id);
  assert.notEqual(definition.writingMethod, "ARP");
  assert.match(catalog.questions[0].instruction, /en précisant les éléments ci-dessous et en les liant entre eux/);
  assert.equal(catalog.questions[0].instruction.split("\n").slice(1).length, 3);
  assert.match(catalog.questions[0].instruction, /Une conséquence humaine/);
  assert.match(definition.evaluationContext!.evaluationGuide!.expectedAnswer, /Trois éléments doivent être précisés et deux liens de causalité/);
  const record = CANADA_1896_1945_HISTORICAL_RECORDS.find(r => r.knowledgeHeadingId === "premiere-guerre-mondiale")!;
  assert.match(record.manual.sections.flatMap(section => section.paragraphs).map(p => p.text).join(" "), /Poincaré relie ces sacrifices/);
});
