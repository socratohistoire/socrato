import { operationRetries } from "../lib/pedagogical-reference/section-a/operation-retries.ts";
import { OPERATION_HELP } from "../lib/student-learning-session/operation-help.ts";
import assert from "node:assert/strict";
import test from "node:test";
import { LocalActivityCreatorProvider } from "../lib/teacher-activity-creator/local-provider.ts";
import { getEligibleActivityQuestions } from "../lib/teacher-activity-creator/preview.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";
import { sectionAGuide } from "../lib/pedagogical-reference/section-a/index.ts";
import { sectionAReferences } from "../lib/pedagogical-reference/section-a/references.ts";
import { visualReading } from "../lib/pedagogical-reference/section-a/visual-reading.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createPedagogicalSession, submitStudentResponse } from "../lib/pedagogical-session-engine/engine.ts";
import { OpenAIPedagogicalResponseAnalyzer, selectRelevantMonographPassages } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import { validReview } from "../lib/pedagogical-session-engine/section-a-state.ts";
import { scenarios, studentCases } from "./section-a-scenarios.ts";

function sessionFor(id: string) {
  const notionId = id.split(":")[1];
  const { questions, documents } = createCatalogLearningSessionQuestions([id]);
  const question = createPedagogicalQuestionDefinition(questions[0], notionId, notionId, documents);
  return { sessionId: "test", activityId: "test", notionId, dashboardHref: "/", questions: [question] };
}

test("Section A — correspondance avec le choix de l’enseignant et le dossier affiché à l’élève", async () => {
  const catalog = await new LocalActivityCreatorProvider("test").getCatalog();
  const selection = getEligibleActivityQuestions({
    title: "Section A", durationMinutes: null, questionCount: null, selectedGroupIds: [],
    workType: "revision", notionIds: catalog.notions.map(n => n.id), operationId: null, questionValidated: true,
  }, catalog);
  const ids = selection.filter(q => !q.causalChainInteraction && ["short-answer", "document-interpretation"].includes(q.format)).map(q => q.id);
  // Les anciennes assignations sur l’opposition au partage conservent leur accompagnement.
  const supported = [...ids, "question:acte-union:document-interpretation-006"].sort();
  assert.deepEqual(Object.keys(studentCases).sort(), supported);
  assert.deepEqual(Object.keys(sectionAReferences).sort(), supported);
  for (const id of ids) {
    const [q] = sessionFor(id).questions;
    const { approvedDocuments, referenceMonograph: mono } = q.evaluationContext!;
    assert.ok(mono.programPrecisions?.length && mono.programPrecisions.every(Boolean), id);
    assert.equal(mono.programPrecisions.length, sectionAReferences[id].precisions.length, id);
    assert.deepEqual(q.documentIds, approvedDocuments.map(doc => doc.id), id);
    for (const doc of approvedDocuments) {
      assert.ok(doc.content && doc.reading?.guidance, doc.id);
      if (doc.reading.kind === "historical_image") assert.ok(visualReading[doc.id], doc.id);
    }
    for (const [, refs] of sectionAGuide(id)!) assert.ok(refs.every(ref => q.documentIds.includes(ref)), id);
    const linked = mono.sections.filter(s => mono.linkedSectionIds?.includes(s.id));
    const selected = selectRelevantMonographPassages(q);
    assert.ok(linked.length && selected.length, id);
    assert.ok(selected.every(p => linked.some(s => s.paragraphs.some(x => x.id === p.id))), id);
    assert.ok(linked.every(s => s.paragraphs.some(x => selected.some(p => p.id === x.id))), id);
  }
});

// Seules les observations du modèle sont simulées. Ces tests vérifient le traitement
// de la réponse, le contexte envoyé et l'historique, pas le jugement du modèle.
for (const id of Object.keys(studentCases)) {
  const session = sessionFor(id);
  const parts = sectionAGuide(id)!;
  for (const [profile, turns] of Object.entries(scenarios(id))) {
    test("Section A — " + id + " / " + profile, async () => {
      let state = createPedagogicalSession(session);
      for (const [index, content] of turns.entries()) {
        const incomplete = profile === "incomplet" || (profile === "complément" && index === 0);
        const error = profile === "lecture" ? content : profile === "erreur" ? "1759" : "";
        const items = parts.map((_, i) => {
          const status = error && !i ? "incorrect" : error ? "missing"
            : incomplete ? i ? "missing" : parts.length > 1 ? "accepted" : "partial"
            : index && !i && parts.length > 1 ? "unchanged" : "accepted";
          const controle = status === "incorrect" ? "contradiction" : status === "unchanged" ? "inchange"
            : status === "accepted" ? profile === "modèle" ? "explicite" : "equivalent" : "manque";
          return { number: i + 1, donnees: [], controle, status, revised: false,
            evidence: ["accepted", "partial"].includes(status) ? content.slice(0,120) : "", error: i ? "" : error };
        });
        let calls = 0;
        let payload;
        const analyzer = new OpenAIPedagogicalResponseAnalyzer({
          apiKey: "simulation", model: "simulation",
          fetch: async (_, init) => {
            calls++;
            const body = JSON.parse(String(init?.body));
            assert.match(body.instructions,/VÉRIFICATION PÉDAGOGIQUE/);
            assert.ok(body.text.format.schema.properties.items.items.required.includes("controle"));
            assert.ok(body.text.format.schema.properties.items.items.required.includes("donnees"));
            payload = JSON.parse(body.input);
            const strategies = operationRetries(session.questions[0].primaryOperationId);
            const coaching = body.text.format.schema.properties.coaching;
            assert.ok(coaching.required.includes("strategy"));
            assert.equal(Object.keys(strategies).length, 3);
            assert.deepEqual(coaching.properties.strategy.enum, ["none", ...Object.keys(strategies)]);
            assert.deepEqual(JSON.parse(body.input).question.operationRetries, strategies);
            const result = { responseDisposition: "substantive", confidence: "high", recognition: "", items,
              usedDocumentIds: [], coaching: { difficulty: "none", strategy: "none", target: 0, question: "", anchor: "", document: 0 } };
            return Response.json({ output: [{ content: [{type: "output_text", text: JSON.stringify(result)}] }] });
          },
        });
        const step = await submitStudentResponse(session, state, content, analyzer);
        state = step.state;
        assert.equal(calls, 1);
        assert.ok(payload);
        const sent = payload as { studentResponse: string; question: { programPrecisions: string[]; operationGuidance: string; operationTip: string; elements: unknown[] }; priorTurn?: { sectionA: unknown } };
        assert.equal(sent.studentResponse, content);
        assert.ok(sent.question.programPrecisions.length && sent.question.operationGuidance);
        const operation = session.questions[0].primaryOperationId as keyof typeof OPERATION_HELP;
        assert.equal(sent.question.operationTip, OPERATION_HELP[operation].tip);
        assert.equal(sent.question.elements.length, parts.length);
        if (index) assert.ok(validReview(sent.priorTurn?.sectionA, id));
        assert.ok(!step.feedback?.technicalNotice);
        const analysis = state.questionStates[0].lastAnalysis!;
        assert.ok(validReview(analysis.sectionA, id));
        assert.equal(step.questionCompleted, !error && !incomplete);
        assert.equal(analysis.correctionPassages?.[0]?.quote ?? "", error);
        if (error || incomplete) {
          assert.ok(step.feedback?.priorityPrompt);
          assert.doesNotMatch(step.feedback.studentFacingText, /Exemple de réponse|Tu peux garder|Pourquoi le revoir/);
        }
        if (index && parts.length > 1) assert.equal(analysis.sectionA.items[0].evidence, turns[0].slice(0,120));
      }
    });
  }
}
