import { drawQuestions, filterIndividualQuestions } from "../lib/teacher-activity-creator/question-search.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { groupSelection, individualQuestions, individualSelection } from "../lib/teacher-activity-creator/individual.ts";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID } from "../lib/teacher-activity-creator/intellectual-operation-learning.ts";
import { createCatalogLearningSessionQuestions, createDemoStudentLearningSession } from "../lib/student-learning-session/demo-provider.ts";
import { isMixedActivity, SECTION_B_ACTIVITIES } from "../lib/section-b-activities.ts";
import { createDemoPedagogicalDefinition } from "../lib/pedagogical-session-engine/demo-definition.ts";
import { createPedagogicalSession } from "../lib/pedagogical-session-engine/engine.ts";

const catalog = await new LocalActivityCreatorProvider("test").getCatalog();
const bank = individualQuestions(catalog);

test("banque individuelle complète, sans doublon ni parcours de guidage", () => {
  const ids = bank.map(q => q.id);
  assert.equal(ids.length, new Set(ids).size);
  assert.deepEqual(new Set(ids), new Set([
    ...catalog.questions.map(q => q.id).filter(id => id !== CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID),
    ...SECTION_B_ACTIVITIES.map(t => "section-b:" + t.id),
  ]));
  const session = createCatalogLearningSessionQuestions(ids, true);
  assert.deepEqual(session.questions.map(q => q.id), ids);
  for (const [i, q] of session.questions.entries()) {
    assert.equal(q.individualContext?.notionId, bank[i].notionId);
    assert.equal(q.number, i + 1);
  }
  const data = createDemoStudentLearningSession()!;
  const definition = createDemoPedagogicalDefinition({ ...data, questions: session.questions, documentCatalog: session.documents });
  const state = createPedagogicalSession(definition);
  assert.deepEqual(state.questionStates.map(q => q.notionId), bank.map(q => q.notionId));
  assert.ok(bank.filter(q => q.section === "B").every(q => q.prompt.startsWith("Décri")));
});

test("une seule activité conserve l’ordre, y compris plusieurs schémas et périodes", () => {
  const ids = [bank.find(q => q.section === "C")!.id, "section-b:boers", bank.find(q => q.section === "A")!.id, "section-b:migrations"];
  const plan = individualSelection(bank, ids)!;
  assert.equal(plan.workType, "revision");
  assert.deepEqual(plan.questionIds, ids);
  assert.deepEqual(createCatalogLearningSessionQuestions(plan.questionIds, true).questions.map(q => q.id), ids);
  assert.equal(individualSelection(bank, [ids[0]])?.workType, "development");
  for (const bad of [[], [ids[1], ids[1]], ["section-b:inconnu"], [ids[2], "inconnue"], [CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID]]) {
    assert.equal(individualSelection(bank, bad), null);
  }
});

test("recherche individuelle par notion, énoncé et mots-clés combinés en A, B et C", () => {
  for (const section of ["A", "B", "C"]) {
    const period = bank.filter(q => q.section === section && q.periodId === "1896-1945");
    const war = period.filter(q => q.notionId === "premiere-guerre-mondiale");
    assert.ok(war.length);
    const matches = filterIndividualQuestions(period, "mondiale  PREMIERE-guerre");
    assert.ok(war.every(q => matches.includes(q)));
    assert.deepEqual(filterIndividualQuestions(period, "  "), period);
    assert.deepEqual(filterIndividualQuestions(period, "inexistantxyz"), []);
  }
  const questions = bank.filter(q => q.section === "A" && q.periodId === "1840-1896");
  const matches = filterIndividualQuestions(questions, "durham acte d'union");
  assert.ok(matches.length && matches.every(q => q.prompt.includes("Durham")));
  assert.ok(matches.every(q => questions.includes(q)));
  assert.ok(filterIndividualQuestions(bank, "Boers schéma").some(q => q.id === "section-b:boers"));
});

test("la section A distingue les formats et affiche l’opération visée pour chaque réponse courte et interprétation de documents", () => {
  const sectionA = bank.filter(q => q.section === "A");
  for (const question of sectionA) {
    const original = catalog.questions.find(q => q.id === question.id)!;
    if (original.causalChainInteraction || original.timelineInteraction || original.associationInteraction) {
      assert.equal(question.icon, "interactive");
    } else if (original.format === "multiple-choice") {
      assert.equal(question.icon, "choice");
    } else {
      const operation = catalog.operations.find(op => op.id === original.operationId);
      assert.ok(operation);
      assert.equal(question.icon, "operation");
      assert.equal(question.format, original.format);
      assert.equal(question.label, operation.label);
    }
  }
  for (const [keyword, icon] of [["QCM", "choice"], ["interactive", "interactive"], ["operation intellectuelle", "operation"]] as const) {
    assert.deepEqual(filterIndividualQuestions(sectionA, keyword), sectionA.filter(q => q.icon === icon));
  }
  for (const [keyword, format] of [["réponse courte", "short-answer"], ["interprétation de documents", "document-interpretation"]] as const) {
    assert.deepEqual(filterIndividualQuestions(sectionA, keyword), sectionA.filter(q => q.icon === "operation" && q.format === format));
  }
  assert.ok(filterIndividualQuestions(sectionA, "établir des faits").some(q => q.format === "short-answer"));
  assert.ok(filterIndividualQuestions(sectionA, "changements continuites").some(q => q.icon === "operation"));
  assert.ok(bank.filter(q => q.section !== "A").every(q => !q.icon));
});

test("la sélection de groupe exige des destinataires et conserve les questions de toutes les sections dans l’ordre choisi", () => {
  const ids = [bank.find(q => q.section === "A")!.id, "section-b:boers", bank.find(q => q.section === "C")!.id, "section-b:migrations"];
  const groups = ["group-01", "group-02"];
  const plan = groupSelection(bank, ids, groups, "  Mon activité  ")!;
  assert.deepEqual(plan.targetedGroupIds, groups);
  assert.equal(plan.title, "Mon activité");
  assert.equal(groupSelection(bank, ids, groups, "")?.title, "Révision · Sections A, B, C");
  assert.equal(groupSelection(bank, [ids[2]], groups, "")?.workType, "development");
  assert.equal(isMixedActivity("activity-group-123"), true);
  assert.equal(isMixedActivity("activity-personal-123"), true);
  assert.equal(isMixedActivity("activity-section-b-123"), false);
  const session = createCatalogLearningSessionQuestions(plan.questionIds, isMixedActivity("activity-group-123"));
  assert.deepEqual(session.questions.map(q => q.id), ids);
  for (const bad of [[], ["group-01", "group-01"], [""]]) {
    assert.equal(groupSelection(bank, ids, bad, ""), null);
  }
  assert.equal(groupSelection(bank, [...ids, "inconnue"], groups, ""), null);
  assert.equal(groupSelection(bank, [], groups, ""), null);
  assert.equal(groupSelection(bank, ids, groups, "a".repeat(151)), null);
});

test("tirage sans doublon parmi les résultats restants des sections A, B et C", () => {
  for (const section of ["A", "B", "C"]) {
    const visible = filterIndividualQuestions(bank.filter(q => q.section === section && q.periodId === "1840-1896"), "a");
    assert.ok(visible.length >= 2);
    const manual = visible[0];
    const remaining = visible.filter(q => q !== manual);
    const copy = [...remaining];
    const first = drawQuestions(remaining, 1);
    assert.equal(first.length, 1);
    const rest = remaining.filter(q => !first.includes(q));
    const next = drawQuestions(rest, rest.length);
    assert.equal(next.length, rest.length);
    assert.deepEqual(new Set([manual, ...first, ...next]), new Set(visible));
    assert.deepEqual(remaining, copy);
    for (const bad of [0, -1, 1.5, remaining.length + 1]) assert.deepEqual(drawQuestions(remaining, bad), []);
  }
});
