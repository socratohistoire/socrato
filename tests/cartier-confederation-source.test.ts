import test from "node:test";
import assert from "node:assert/strict";
import { BRITISH_NORTH_AMERICA_CARTIER_CONFEDERATION_DOCUMENT as cartier, BRITISH_NORTH_AMERICA_CAUSES_POLITICAL_ECONOMIC_DEVELOPMENT_QUESTION as question, BRITISH_NORTH_AMERICA_CAUSES_DEVELOPMENT_DOCUMENTS as documents } from "../lib/pedagogical-reference/british-north-america-confederation-documents.ts";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";

test("Cartier repose sur deux passages du même discours français du 7 février 1865, pages 56 et 61", () => {
  assert.equal(cartier.historicalDate, "7 février 1865");
  assert.equal(cartier.sourceUrl, "https://hcmc.uvic.ca/confederation/fr/lgPCLA_fr_1865-02-07.html");
  assert.match(cartier.sourceLocator, /p\. 56 et 61/);
  assert.match(cartier.rightsStatement, /domaine public.*adapté/);
  assert.match(cartier.transcription, /un seul gouvernement.*intérêts particuliers et locaux/);
  assert.match(cartier.transcription, /différences d’origine et de religion/);
  assert.match(cartier.transcription, /\[…\].*gouvernement central.*gouvernements locaux.*droits civils et religieux/);
  assert.match(cartier.sourceLocator, /Or, si le Canada adopte ces résolutions/);
  assert.doesNotMatch(JSON.stringify(cartier), /21 février|1865-02-21|367-368|montage d’extraits|ports maritimes|Le Parlement central/);
});

test("le document 2 et sa provenance corrigée arrivent dans toutes les questions concernées et dans l’analyse", () => {
  const affected = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.historicalDocumentIds.includes(cartier.id));
  assert.ok(affected.some(q => q.id.endsWith(":document-interpretation-002")));
  assert.ok(affected.some(q => q.id === question.id));
  for (const q of affected) {
    const session = createCatalogLearningSessionQuestions([q.id]);
    const doc = session.documents.find(d => d.id === cartier.id)!;
    assert.ok(doc.content.kind === "historical_excerpt");
    assert.equal(doc.content.excerpt, cartier.transcription);
    assert.match(doc.content.excerpt, /Les gouvernements locaux.*droits civils et religieux/);
    assert.deepEqual([...new Set(doc.sourceUrls)], [cartier.sourceUrl]);
    assert.equal(doc.dateLabel, "7 février 1865");
    const def = createPedagogicalQuestionDefinition(session.questions[0], q.knowledgeHeadingId, "Fédération", session.documents);
    assert.equal(def.evaluationContext!.approvedDocuments.find(d => d.id === cartier.id)!.content, cartier.transcription);
  }
  assert.equal(question.sourceCatalog.find(s => s.id === `document-source:${cartier.id}`)!.url, cartier.sourceUrl);
});

test("le dossier conserve ses six documents et son appui distinct sur la défense, sans changer le corrigé", () => {
  assert.equal(documents.length, 6);
  assert.equal(documents[1].id, cartier.id);
  assert.match(documents[3].transcription!, /défendre|défense|forces/);
  assert.match(question.expectedAnswer, /crainte militaire encourageant la défense commune/);
  assert.match(question.expectedAnswer, /diversité des populations favorisant la préservation des affaires locales/);
});


test("la comparaison conserve un appui explicite pour la priorité locale de Cartier", () => {
  const comparison = PEDAGOGICAL_QUESTION_CATALOG.find(q => q.id === "question:acte-de-l-amerique-du-nord-britannique:document-interpretation-002")!;
  assert.deepEqual(comparison.historicalDocumentIds, ["AANB-T-001", "AANB-T-002", "AANB-T-003"]);
  assert.match(comparison.expectedAnswer, /Cartier favorise la fédération.*maîtrise provinciale des affaires locales/);
  assert.match(cartier.transcription, /Les gouvernements locaux seraient chargés de protéger les personnes, les propriétés et les droits civils et religieux/);
});
