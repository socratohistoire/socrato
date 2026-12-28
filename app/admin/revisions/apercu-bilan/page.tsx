import { DashboardContent } from "@/app/eleve/tableau-de-bord/dashboard-view";
import "@/app/eleve/tableau-de-bord/dashboard.css";
import { RevisionExercise } from "@/app/components/history-revision/exercise";
import { revisionBank } from "@/lib/history-revisions/bank";
import { revisionEvidence } from "@/lib/history-revisions/evidence";
import { suggestedRevisions } from "@/lib/history-revisions/suggestions";
import { sectionAGuide } from "@/lib/pedagogical-reference/section-a";
import { createSectionAReport } from "@/lib/student-dashboard/section-a-report";
import type { StudentDashboardData } from "@/lib/student-dashboard/types";
import { createCatalogLearningSessionQuestions } from "@/lib/student-learning-session/demo-provider";
import type { StudentQuestionRuntimeProgress } from "@/lib/student-progress/types";

// Seules les observations sont simulées. Le bilan et la sélection utilisent le parcours élève.
function observation(questionId: string, target: number, error: string, strength?: string): StudentQuestionRuntimeProgress {
  return {
    questionId, status: "completed", attemptNumber: 2, resultStatus: "to_work_on",
    hintLevel: 0, nonExploitableCount: 0, hintRequestCount: 0,
    lastAnalysis: {
      responseDisposition: "substantive", confidence: "high", nextAction: "request_revision",
      historicalAccuracy: strength ? "partial" : "not_demonstrated",
      pedagogicalOutcome: strength ? "partially_satisfactory" : "insufficient",
      primaryOperationPerformance: "demonstrated", documentUse: "demonstrated", justificationQuality: "demonstrated",
      observedStrengths: strength ? [strength] : [], missingElements: [], demonstratedKnowledgeIds: [],
      observedOperationIds: [], usedDocumentIds: [],
      sectionA: {
        questionId, difficulty: "fact", target, clarify: false,
        items: sectionAGuide(questionId)!.map((_, i) => i === target
          ? { status: "incorrect", error, evidence: "", level: 1 }
          : { status: "accepted", error: "", evidence: strength ?? "", level: 0 }),
      },
    },
  };
}

export default async function Preview({ searchParams }: { searchParams: Promise<{ etape?: string; activity?: string }> }) {
  const states = [
    observation("question:statut-du-canada-dans-l-empire-britannique:westminster-autonomie-1931", 1,
      "Le Canada rapatrie sa Constitution en 1931.",
      "Tu as reconnu que le Statut de Westminster donne au Canada son autonomie législative."),
    observation("question:premiere-guerre-mondiale:identifier-conscription-1917", 0,
      "En 1917, le recrutement reste volontaire."),
  ];
  const ids = states.map(s => s.questionId);
  const codes = suggestedRevisions([], revisionEvidence(ids, states));
  const revisions = revisionBank.filter(r => codes.some(code => code === r.code))
    .sort((a, b) => a.page - b.page || a.code.localeCompare(b.code, "fr", { numeric: true }));
  const { etape, activity: selectedId } = await searchParams;
  const previewKey = (id:string)=>"socrato:apercu-bilan:" + id + ":" + revisions.map(r=>r.id).join("--");
  if (etape === "revision") {
    return <RevisionExercise revisions={revisions} storageKey={previewKey(selectedId==="operations" ? "operations" : "preview")}
      returnTo={"/admin/revisions/apercu-bilan?etape=archive&activity=" + (selectedId==="operations" ? "operations" : "preview") + "#bilan"} />;
  }
  const { questions } = createCatalogLearningSessionQuestions(ids, true);
  const historicalPeriod = { startYear: 1896, endYear: 1945 };
  const id = "preview";
  const data: StudentDashboardData = {
    source: "local_demo", defaultActivityId: id, selectedActivityId: id,
    notions: revisions.map(r => ({ id: r.headingId, title: r.notion, description: "", historicalPeriod })),
    activities: [{
      id, activityTitle: "Le Canada et l’Empire britannique", activityType: "revision",
      historicalPeriod, notionIds: revisions.map(r => r.headingId), origin: "teacher_assigned",
      publicationDate: "14 déc. 2026", completedAt: "2026-12-16T16:00:00Z", durationMinutes: 0, activityStatus: "completed", progressPercentage: 100,
      isRecent: false, actionHref: "#bilan", operations: [], historicalKnowledge: [], historicalKnowledgeIds: [],
      revisionTitles: revisions.map(r => r.title),
      summary: {
        state: "local_demo_structured", sectionA: createSectionAReport(questions, states),
        strengths: [], consolidationTargets: [], recommendation: null,
        consolidationActivity: null, consolidationProgress: null,
      },
    }],
  };
  const original = data.activities[0];
  // Activité fictive plus longue pour vérifier les sept cartes avec le sélecteur élève.
  const allIds = [
    "question:deuxieme-phase-d-industrialisation:causalite-industrie-guerre",
    "question:seconde-guerre-mondiale:entree-en-guerre-1914-1939",
    "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec",
    "question:transversal:chronology-first-world-war",
    "question:politique-interieure-canadienne:pensionnats-assimilation-1896-1945",
    ...ids,
  ];
  const allQuestions = createCatalogLearningSessionQuestions(allIds, true).questions;
  const allStates = allIds.map((questionId): StudentQuestionRuntimeProgress =>
    states.find(state => state.questionId === questionId) ?? {
      questionId, status: "completed", resultStatus: "mastered", attemptNumber: 1,
      hintLevel: 0, nonExploitableCount: 0, hintRequestCount: 0,
    });
  // Deux réussites observées sur les réponses fictives de cette activité plus longue.
  for (const [index, text] of [
    [1, "Tu as distingué l’entrée en guerre du Canada en 1914 de celle de 1939."],
    [3, "Tu as situé la guerre des Boers avant la Première Guerre mondiale."],
  ] as const) {
    allStates[index].lastAnalysis = {
      ...states[0].lastAnalysis!, sectionA: undefined, observedStrengths: [text],
      historicalAccuracy: "demonstrated", pedagogicalOutcome: "satisfactory", nextAction: "complete_question",
    };
  }
  data.activities.push({
    ...original, id: "operations", activityTitle: "Le Canada de 1896 à 1945",
    notionIds: [...new Set(allQuestions.flatMap(q => q.individualContext?.notionId ?? []))],
    publicationDate: "9 déc. 2026", completedAt: "2026-12-12T16:00:00Z",
    summary: { ...original.summary, sectionA: createSectionAReport(allQuestions, allStates) },
  });
  // Six bilans fictifs sur deux périodes pour essayer l’historique complet.
  const firstPeriod = { startYear: 1840, endYear: 1896 };
  for (const [archiveId, activityTitle, period, questionId, date] of [
    ["politique", "La Politique nationale", firstPeriod, "question:politique-nationale:document-interpretation-001", "2026-12-08"],
    ["industrie", "L’industrie en temps de guerre", historicalPeriod, allIds[0], "2026-12-01"],
    ["territoire", "Le territoire du Québec", historicalPeriod, "question:politique-interieure-canadienne:territoire-quebec-1896-1912", "2026-11-23"],
    ["union", "L’Acte d’Union", firstPeriod, "question:acte-union:multiple-choice-001", "2026-11-10"],
  ] as const) {
    const past = createCatalogLearningSessionQuestions([questionId]).questions;
    const completedAt = date + "T17:30:00Z";
    data.activities.push({
      ...original, id: archiveId, activityTitle, historicalPeriod: period,
      notionIds: [questionId.split(":")[1]], publicationDate: new Date(completedAt).toLocaleDateString("fr-CA"), completedAt,
      revisionTitles: [], summary: {
        ...original.summary, sectionA: createSectionAReport(past, [{
          questionId, status: "completed", resultStatus: "mastered", attemptNumber: 1,
          hintLevel: 0, nonExploitableCount: 0, hintRequestCount: 0,
        }]),
      },
    });
  }
  const title = "La guerre des Boers";
  const params = new URLSearchParams({
    individual: "group", fromReport: "1", title,
    questionIds: "question:statut-du-canada-dans-l-empire-britannique:laurier-compromis-guerre-boers",
  });
  data.activities.unshift({
    ...original, id: "nouvelle", activityTitle: title, activityStatus: "not_started",
    publicationDate: "17 déc. 2026", completedAt: undefined, progressPercentage: 0, isRecent: true,
    notionIds: [original.notionIds[0]], revisionTitles: [],
    actionHref: "/teacher/activities/new/student-preview?" + params,
    summary: { ...original.summary, state: "pending", sectionA: undefined },
  });
  // Dans cet aperçu uniquement, l’élève a déjà répondu à la première des deux questions.
  const ongoingTitle = "La Première Guerre mondiale";
  const ongoingParams = new URLSearchParams({
    individual: "group", fromReport: "reprise", title: ongoingTitle,
    questionIds: [
      "question:premiere-guerre-mondiale:causes-declenchement-1914",
      "question:premiere-guerre-mondiale:identifier-conscription-1917",
    ].join(","),
  });
  data.activities.splice(1, 0, {
    ...data.activities[0], id: "en-cours", activityTitle: ongoingTitle, activityStatus: "in_progress",
    publicationDate: "15 déc. 2026", progressPercentage: 50, isRecent: false,
    notionIds: ["premiere-guerre-mondiale"], actionHref: "/teacher/activities/new/student-preview?" + ongoingParams,
  });
  if (etape !== "groupe") {
    const personalTitle = "La crise de 1929";
    const personalParams = new URLSearchParams({
      individual: "1", fromReport: "1", title: personalTitle,
      questionIds: "question:deuxieme-phase-d-industrialisation:crise-1929-marche-americain",
    });
    data.activities.splice(2, 0, {
      ...data.activities[0], id: "individuelle", activityTitle: personalTitle, individual: true, isRecent: false,
      publicationDate: "14 déc. 2026", notionIds: ["deuxieme-phase-d-industrialisation"],
      actionHref: "/teacher/activities/new/student-preview?" + personalParams,
    });
  }
  for (const activity of data.activities) {
    if (activity.revisionTitles?.length) activity.revisionKey = previewKey(activity.id);
  }
  data.defaultActivityId="nouvelle";
  data.selectedActivityId = etape === "nouvelle" || etape === "accueil" || etape === "groupe" ? "nouvelle" : selectedId ?? id;
  return <DashboardContent dashboardData={data} preview="revision" reveal={etape!=="archive"} />;
}
