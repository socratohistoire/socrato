// Essai volontaire avec réponses fictives. Appels facturés, hors de la suite automatique.
// SOCRATO_TEST_SECTION_A=1 node --env-file=.env.local --experimental-transform-types tests/section-a-live.ts
import { scenarios, studentCases } from "./section-a-scenarios.ts";
import assert from "node:assert/strict";
import { createConfiguredOpenAIPedagogicalAnalyzer } from "../lib/pedagogical-session-engine/openai-analyzer.ts";
import { createPedagogicalQuestionDefinition } from "../lib/pedagogical-session-engine/question-context.ts";
import { createPedagogicalSession, submitStudentResponse } from "../lib/pedagogical-session-engine/engine.ts";
import { createCatalogLearningSessionQuestions } from "../lib/student-learning-session/demo-provider.ts";

const cases: [string, [string, string][]][] = [
  ["question:politique-interieure-canadienne:election-laurier-1896", [
    ["C’est le premier Canadien français à être premier ministre du Canada.", "satisfactory"],
  ]],
  ["question:role-des-femmes:short-answer-002", [
    ["Certaines femmes propriétaires pouvaient voter avant la loi de 1849, puis elles ont perdu ce droit.", "satisfactory"],
  ]],
  ["question:exploitations-agricoles:abolition-seigneuriale-changement-continuite", [
    ["Les corvées disparaissent, mais certains doivent toujours payer une rente.", "satisfactory"],
  ]],
  ["question:industrie-forestiere:villes-americaines-bois-sciage", [
    ["Il faut construire plus de maisons aux États-Unis donc on achète plus de planches.", "partially_satisfactory"],
    ["Le Québec augmente alors sa production de bois scié pour ces clients.", "satisfactory"],
  ]],
  ["question:acte-union:001", [
    ["Les Patriotes veulent que les élus contrôlent le budget. Londres refuse et permet au gouverneur de prendre l’argent sans le vote de la Chambre. Certains perdent donc confiance dans les moyens parlementaires et se tournent vers la rébellion.", "satisfactory"],
  ]],
  ["question:gouvernement-responsable:document-interpretation-002", [
    ["Des opposants manifestent à Montréal et les émeutiers incendient le Parlement.", "satisfactory"],
  ]],
  ["question:economie-coloniale:document-interpretation-006", [
    ["Les produits naturels visés peuvent traverser la frontière sans droits de douane.", "satisfactory"],
  ]],
  ["question:affaires-indiennes:document-interpretation-002", [
    ["Ses cheveux sont plus courts sur le deuxième portrait.", "partially_satisfactory"],
  ]],
  ["question:acte-de-l-amerique-du-nord-britannique:document-interpretation-001", [
    ["Le Manitoba et la Colombie-Britannique s’ajoutent au Canada, qui s’agrandit vers l’ouest.", "satisfactory"],
  ]],
  ["question:relations-federales-provinciales:document-interpretation-003", [
    ["Le Manitoba devient une province du Canada.", "satisfactory"],
  ]],
  ["question:politique-nationale:document-interpretation-004", [
    ["On offre des terres gratuites pour attirer des familles de cultivateurs dans l’Ouest.", "satisfactory"],
  ]],
  ["question:migrations:short-answer-001", [
    ["L’exode rural, quand les gens quittent les campagnes pour aller vivre en ville.", "satisfactory"],
  ]],
  ["question:presence-de-l-eglise-catholique:short-answer-004", [
    ["Il y a un secteur scolaire catholique et un secteur protestant.", "partially_satisfactory"],
  ]],
  ["question:manifestations-socioculturelles:short-answer-002", [
    ["Les deux universités offrent la médecine.", "partially_satisfactory"],
  ]],
  ["question:premiere-phase-d-industrialisation:canal-lachine-manufactures", [
    ["Le canal permet de transporter les marchandises jusqu’aux usines.", "partially_satisfactory"],
  ]],
  ["question:deuxieme-phase-d-industrialisation:facteurs-naturels-hydroelectricite", [
    ["Beaucoup de rivières et des chutes d’eau.", "satisfactory"],
  ]],
  ["question:statut-du-canada-dans-l-empire-britannique:laurier-compromis-guerre-boers", [
    ["Laurier permet à des volontaires canadiens de partir combattre.", "satisfactory"],
  ]],
  ["question:seconde-guerre-mondiale:entree-en-guerre-1914-1939", [
    ["En 1914, le Canada entre en guerre automatiquement quand le Royaume-Uni le fait. En 1939 le Parlement canadien débat et le Canada décide lui-même d’entrer en guerre.", "satisfactory"],
  ]],
  ["question:premiere-guerre-mondiale:consequences-conscription-travail-femmes", [
    ["La conscription rapproche les francophones et les anglophones. Les femmes sont exclues des usines de guerre.", "insufficient"],
    ["Au contraire, la conscription divise les deux groupes car ils sont en désaccord sur le service obligatoire.", "partially_satisfactory"],
    ["Les usines doivent produire des munitions pour les soldats donc elles embauchent davantage de femmes.", "satisfactory"],
  ]],
  ["question:premiere-guerre-mondiale:identifier-conscription-1917", [
    ["La conscripsion", "satisfactory"],
  ]],
];

if (process.env.SOCRATO_TEST_SECTION_A === "1") {
  const analyzer = createConfiguredOpenAIPedagogicalAnalyzer();
  const failures: string[] = [];
  // Pour examiner une question précise, spécifier son identifiant complet.
  // Chaque scénario commence dans une séance indépendante (neuf envois au maximum).
  const selected = process.env.SOCRATO_TEST_SECTION_A_QUESTION;
  const sample = [...cases];
  if (selected) {
    assert.ok(Object.hasOwn(studentCases, selected), "Question de section A inconnue.");
    sample.length = 0;
    for (const [profile, turns] of Object.entries(scenarios(selected))) {
      sample.push([selected, turns.map((text, index) => [text,
        ["erreur", "lecture", "incomplet"].includes(profile) || (profile === "complément" && index === 0)
          ? "retry" : "satisfactory"])]);
    }
  }
  for (const [id, turns] of sample) {
    const notionId = id.split(":")[1];
    const { questions, documents } = createCatalogLearningSessionQuestions([id]);
    const definition = createPedagogicalQuestionDefinition(questions[0], notionId, notionId, documents);
    const session = { sessionId: "test", activityId: "test", notionId, dashboardHref: "/", questions: [definition] };
    let state = createPedagogicalSession(session);
    for (const [text, expected] of turns) {
      const step = await submitStudentResponse(session, state, text, analyzer);
      state = step.state;
      const result = state.questionStates[0].lastAnalysis;
      console.log(id, step.feedback?.studentFacingText);
      const correct = expected === "retry"
        ? result?.pedagogicalOutcome === "partially_satisfactory" || result?.pedagogicalOutcome === "insufficient"
        : result?.pedagogicalOutcome === expected;
      if (step.feedback?.technicalNotice || !correct || !result?.sectionA || result.sectionA.clarify) {
        failures.push(id + " — " + text);
        break;
      }
    }
  }
  assert.deepEqual(failures, []);
}
