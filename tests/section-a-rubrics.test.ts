import assert from "node:assert/strict";
import test from "node:test";
import { PEDAGOGICAL_QUESTION_CATALOG } from "../lib/pedagogical-reference/question-catalog.ts";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION } from "../lib/teacher-activity-creator/intellectual-operation-learning.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import { guidanceCard } from "../lib/student-dashboard/guidance-bank.ts";
import { sectionARubric } from "../lib/student-learning-session/section-a-rubrics.ts";

test("chaque question de section A, y compris en guidage, possède sa grille et garde les documents nécessaires", () => {
  const bank = [...PEDAGOGICAL_QUESTION_CATALOG, CAUSES_CONSEQUENCES_LEARNING_QUESTION];
  for (const q of bank) {
    const grid = sectionARubric(q.id);
    if (q.format === "development-150") {
      assert.equal(grid, undefined, q.id);
      continue;
    }
    assert.ok(grid, q.id);
    assert.equal(grid.at(-1)?.points, 0, q.id);
    assert.ok(grid.every((cell, i) => cell.criterion && (!i || cell.points < grid[i-1].points)), q.id);
    assert.ok(!q.distractors.some(id => q.historicalDocumentIds.includes(id)), q.id);
    const { questions: [live], documents } = createCatalogLearningSessionQuestions([q.id]);
    assert.deepEqual(live.documentRelations.map(d => d.documentId), q.historicalDocumentIds, q.id);
    for (const id of live.requiredDocumentIds ?? []) assert.ok(documents.some(doc => doc.id === id), q.id + " — " + id);
  }
});

test("le barème dépend du comportement attendu", () => {
  const points = (id: string) => sectionARubric("question:" + id)?.map(c => c.points);
  assert.deepEqual(points("acte-union:timeline-001"), [2, 0]);
  assert.deepEqual(points("premiere-guerre-mondiale:identifier-conscription-1917"), [1, 0]);
  assert.deepEqual(points("premiere-guerre-mondiale:consequence-conscription-emeutes-quebec"), [2, 1, 0]);
  assert.match(sectionARubric("question:acte-de-l-amerique-du-nord-britannique:document-interpretation-002")![0].criterion, /trois points de vue.*indice par texte/);
});

test("les chaînes de trois éléments partagent le barème de causalité sans indices historiques", () => {
  const reference = sectionARubric("question:milieux-urbains:causalite-expansion");
  assert.deepEqual(reference, [
    { points: 3, criterion: "Tu précises les trois éléments et établis les deux liens de causalité." },
    { points: 2, criterion: "Tu précises deux ou trois éléments et établis un seul lien de causalité." },
    { points: 1, criterion: "Tu précises deux ou trois éléments sans établir de lien correct." },
    { points: 0, criterion: "Tu précises un seul élément ou aucun." },
  ]);
  const causal = PEDAGOGICAL_QUESTION_CATALOG.filter(q => q.operationId === "causal_connections" && q.format !== "development-150");
  assert.ok(causal.length >= 20);
  for (const q of causal) {
    assert.match(q.prompt, /^Explique comment /u, q.id);
    const [instruction, ...elements] = q.instruction.split("\n");
    assert.equal(instruction, "Réponds à la question en précisant les éléments ci-dessous et en les liant entre eux.", q.id);
    assert.equal(elements.length, 3, q.id);
    assert.equal(new Set(elements.filter(e => e.trim())).size, 3, q.id);
    assert.deepEqual(sectionARubric(q.id), reference, q.id);
    assert.equal(sectionAGuide(q.id)?.length, 3, q.id);
    assert.ok(guidanceCard(q.operationId, q.id), q.id);
    assert.equal(createCatalogLearningSessionQuestions([q.id]).questions[0].primaryOperationId, q.operationId, q.id);
  }
});

test("les treize autres exercices évaluent leur propre opération sur deux points", () => {
  const operations = {
    "question:acte-union:document-interpretation-009": "causes_and_consequences",
    "question:gouvernement-responsable:short-answer-007": "establish_facts",
    "question:gouvernement-responsable:short-answer-008": "causes_and_consequences",
    "question:affaires-indiennes:document-interpretation-001": "relationships_between_facts",
    "question:gouvernement-responsable:document-interpretation-005": "causes_and_consequences",
    "question:relations-federales-provinciales:document-interpretation-019": "causes_and_consequences",
    "question:relations-federales-provinciales:document-interpretation-018": "causes_and_consequences",
    "question:politique-nationale:document-interpretation-008": "relationships_between_facts",
    "question:migrations:short-answer-007": "causes_and_consequences",
    "question:presence-de-l-eglise-catholique:short-answer-002": "causes_and_consequences",
    "question:presence-de-l-eglise-catholique:short-answer-004": "relationships_between_facts",
    "question:manifestations-socioculturelles:short-answer-001": "causes_and_consequences",
    "question:deuxieme-phase-d-industrialisation:hydroelectricite-implantation-industries": "causes_and_consequences",
  };
  for (const [id, operation] of Object.entries(operations)) {
    const q = PEDAGOGICAL_QUESTION_CATALOG.find(q => q.id === id);
    assert.ok(q, id);
    assert.equal(q.operationId, operation, id);
    assert.doesNotMatch(q.prompt + q.instruction, /liens? de causalité/iu, id);
    assert.ok(q.expectedAnswer && guidanceCard(operation, id), id);
    assert.equal(sectionARubric(id)?.[0].points, 2, id);
    assert.equal(createCatalogLearningSessionQuestions([id]).questions[0].primaryOperationId, operation, id);
    if (operation !== "establish_facts") assert.ok(sectionAGuide(id)?.length, id);
  }
});

test("avant la réponse, les grilles A ne fournissent ni nom propre ni date en plus de la consigne", () => {
  for (const q of [...PEDAGOGICAL_QUESTION_CATALOG, CAUSES_CONSEQUENCES_LEARNING_QUESTION]) {
    if (q.format === "development-150") continue;
    for (const { criterion } of sectionARubric(q.id)!) {
      const terms = criterion.replace(/(?:^|[.] )\p{Lu}\p{Ll}+ /gu, "").match(/\p{Lu}\p{L}+|\d{4}/gu) ?? [];
      for (const term of terms) assert.ok(q.prompt.includes(term), q.id + " — " + term);
    }
  }
});

test("les critères visibles ne livrent pas le raisonnement ou les faits à déduire", () => {
  for (const [id, hints] of [
    ["milieux-urbains:objectif-commun", /maladie|hygiène|santé|lait|toilette/iu],
    ["milieux-urbains:causalite-transport", /tramway|déplacement|voyageurs|population/iu],
    ["milieux-urbains:construction-bains-publics", /laver|hygiène|propreté|logement|eau chaude|baignoire|maison|toilette/iu],
    ["milieux-urbains:bains-publics", /laver|hygiène|propreté|nager|natation|cours|loisir|sport|récréati|baignoire/iu],
    ["milieux-urbains:tramways-quebec", /cheva|chevaux|électri|tracti|attelage|fil aérien|perche|moteur/iu],
    ["milieux-urbains:repartition-1901-1921", /majorit|hausse|baisse|augmente|diminue|%/iu],
    ["milieux-urbains:croissance-villes", /industrie|travail|emploi|usine|immigra|exode/iu],
    ["milieux-urbains:causalite-goutte-de-lait", /lait|digestif|décès|baisse|nourrisson|maladie/iu],
    ["milieux-urbains:causalite-expansion", /logement|quartier|habitant|maison|emploi|travail/iu],
    ["milieux-urbains:aqueduc-egouts", /distribu|évacu|usée|potable|robinet|amène|arriv|sortie/iu],
    ["milieux-urbains:conditions-sanitaires", /fosse|toilette|décès|mortalité|élevé|bas de la ville|haut de la ville/iu],
    ["milieux-urbains:consequence-egouts", /maladie|\beaux?\b|usée|propre|insalubr|assain|odeur|contamin/iu],
    ["milieux-urbains:arvida-aluminerie", /maison|travailleur|ouvrier|loger|logement|main.d.œuvre|rue|habit|famille|campement/iu],
    ["milieux-urbains:filtration-atwater", /typhoïde|épidémie|eau|santé|maladie|potable|contamin|microbe/iu],
    ["milieux-urbains:goutte-de-lait", /lait|bébé|nourrisson|santé|mortalité|maladie|soins|survie/iu],
    ["milieux-urbains:mortalite-infantile", /lait|bactérie|microbe|chaleur|transport|diarrhée|contamin/iu],
    ["milieux-urbains:maladies-infectieuses", /\bair\b|fenêtre|hygiène|occupant|contact|logement|famille|surpeuplement/iu],
    ["economie-coloniale:document-interpretation-002", /tarif|difficult|marché/iu],
    ["industrie-forestiere:scieries-villages-saguenay", /emploi|installation/iu],
    ["relations-federales-provinciales:document-interpretation-004", /recours|grief/iu],
    ["statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931", /limite|constitution/iu],
    ["gouvernement-responsable:document-interpretation-003", /loi|condition/iu],
  ] as const) {
    const grid = sectionARubric("question:" + id);
    assert.ok(grid, id);
    for (const cell of grid) assert.doesNotMatch(cell.criterion, hints, id);
  }
});
