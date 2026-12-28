import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import type { StudentSession, StudentSessionRepository } from "../lib/student-access/session.ts";
import { loadAuthorizedStudentDashboard } from "../lib/student-dashboard/access.ts";
import { createDemoStudentDashboard, DEMO_INTELLECTUAL_OPERATIONS, LocalDemoStudentDashboardProvider } from "../lib/student-dashboard/demo-provider.ts";
import { ACTE_UNION_HISTORICAL_KNOWLEDGE } from "../lib/student-dashboard/historical-knowledge-catalog.ts";
import { conciseStrategy, conciseStrengths } from "../lib/student-dashboard/concise-summary.ts";
import { getHistoricalPeriodLabel } from "../lib/student-dashboard/historical-period.ts";
import { getKnowledgeScrollState, getNextKnowledgeScrollTop } from "../lib/student-dashboard/knowledge-scroll.ts";
import { ACTIVITY_STATUS_LABELS, ACTIVITY_TYPE_LABELS, isNewAssignment, getActivityActionLabel, getWorkedHistoricalKnowledge, getWorkedOperations, getNotionsHistoricalPeriod } from "../lib/student-dashboard/presentation.ts";
import type { StudentDashboardProvider } from "../lib/student-dashboard/provider.ts";
import { archiveDate, archiveView, assignmentColumns, dashboardLists, getHistoryReportUrl, getActivityDashboardUrl, getConsolidationStrategyKey, getLearningSessionUrl, getSelectedActivity, prioritizeDashboardActivities } from "../lib/student-dashboard/selection.ts";
import type { StudentDashboardData } from "../lib/student-dashboard/types.ts";

const viewSource = readFileSync("app/eleve/tableau-de-bord/dashboard-view.tsx", "utf8");
const reportSource = readFileSync("app/eleve/tableau-de-bord/section-a-report.tsx", "utf8");
const cssSource = ["dashboard.css", "section-a-report.css"]
  .map(file => readFileSync("app/eleve/tableau-de-bord/" + file, "utf8")).join("\n");
const pageSource = readFileSync("app/eleve/tableau-de-bord/page.tsx", "utf8");
const providerSource = readFileSync("lib/student-dashboard/demo-provider.ts", "utf8");
const databaseProviderSource = readFileSync("lib/student-dashboard/database-provider.ts", "utf8");

test("conserve une piste de consolidation après trois tentatives même si la réponse finale est réussie", () => {
  assert.match(databaseProviderSource, /operation\.status === "needs_work" \|\| operation\.status === "consolidate"/);
  assert.match(databaseProviderSource, /attemptNumber >= 3/);
});
const knowledgeScrollSource = readFileSync("app/eleve/tableau-de-bord/knowledge-scroll-region.tsx", "utf8");
const databaseSource = readFileSync("lib/server/database.ts", "utf8");
const sessionViewSource = readFileSync("app/eleve/activite/[activityId]/session-view.tsx", "utf8");

class TestSessions implements StudentSessionRepository {
  constructor(private active: boolean) {}
  async create(): Promise<StudentSession> { throw new Error("Not used."); }
  async findActiveByToken(token: string): Promise<StudentSession | null> {
    return this.active && token === "valid-session" ? { token, anonymousStudentId: "anonymous-test-student", credentialId: "credential-test", expiresAt: new Date("2099-01-01") } : null;
  }
  async revokeByToken(): Promise<void> {}
}
class TestProvider implements StudentDashboardProvider {
  constructor(private data: StudentDashboardData) {}
  async getForAnonymousStudent(): Promise<StudentDashboardData> { return this.data; }
}

test("protège le tableau de bord avec la session élève", async () => {
  const provider = new TestProvider(createDemoStudentDashboard());
  assert.equal(await loadAuthorizedStudentDashboard(undefined, new TestSessions(true), provider), null);
  assert.equal(await loadAuthorizedStudentDashboard("invalid", new TestSessions(false), provider), null);
  assert.ok(await loadAuthorizedStudentDashboard("valid-session", new TestSessions(true), provider));
  assert.match(pageSource, /redirect\("\/eleve"\)/);
});

test("isole les résultats persistés au serveur des anciennes données du navigateur", () => {
  assert.match(viewSource, /if \(data\.source === "server"\)[\s\S]*setDashboardData\(data\)/);
  assert.doesNotMatch(viewSource, /applyStoredStudentActivityOutcomes|applyStoredStudentProgress/);
});

test("considère comme réussie une consolidation terminée avec l’aide de Socrato", () => {
  assert.match(sessionViewSource, /successful: Boolean\(result && result\.status !== "to_work_on"\)/);
  assert.match(viewSource, /savedConsolidationProgress\?\.state === "continue" && targetOperationMastered/);
});

test("garde la connexion Supabase ouverte entre les interactions élève", () => {
  assert.match(databaseSource, /connect_timeout: 30/);
  assert.match(databaseSource, /idle_timeout: 300/);
});

test("affiche par défaut l’activité récente avec son titre personnalisé", () => {
  const activity = getSelectedActivity(createDemoStudentDashboard());
  assert.equal(activity.id, "demo-teacher-practice-1");
  assert.equal(activity.isRecent, true);
  assert.equal(activity.activityTitle, "Test – Révision de l’Acte d’Union");
  assert.equal(activity.origin, "teacher_assigned");
  assert.equal(activity.activityType, "revision");
});

test("conserve tous les champs distincts de la carte principale", () => {
  const activity = getSelectedActivity(createDemoStudentDashboard());
  assert.equal(ACTIVITY_TYPE_LABELS[activity.activityType], "Activité de révision");
  assert.equal(activity.publicationDate, "4 août 2026");
  assert.equal(getHistoricalPeriodLabel(activity.historicalPeriod), "1840–1896");
  assert.equal(activity.durationMinutes, 25);
  assert.equal(activity.historicalKnowledgeIds.length, 4);
  assert.equal(activity.progressPercentage, 0);
  assert.equal(activity.activityStatus, "not_started");
});

test("présente Commencer, Poursuivre et Voir mon bilan selon l’état", () => {
  const activities = createDemoStudentDashboard().activities;
  assert.equal(getActivityActionLabel(activities.find(({ activityStatus }) => activityStatus === "not_started")!), "Commencer l’activité");
  assert.equal(getActivityActionLabel(activities.find(({ activityStatus }) => activityStatus === "in_progress")!), "Poursuivre l’activité");
  assert.equal(getActivityActionLabel(activities.find(({ activityStatus }) => activityStatus === "completed")!), "Consulter mon bilan");
  assert.deepEqual(new Set(Object.values(ACTIVITY_STATUS_LABELS)), new Set(["À commencer", "En cours", "Terminée"]));
});

test("Socrato distingue les activités à commencer, à poursuivre et terminées", () => {
  assert.match(viewSource, /Ton enseignant t’a préparé une nouvelle activité/);
  assert.match(viewSource, /underway \? "Bon retour/);
  assert.match(viewSource, /completed \? "Bravo/);
  assert.match(viewSource, /href=\{activity.actionHref\}/);
});

test("le rayonnement est réservé à la dernière activité assignée encore à commencer", () => {
  const activity = { ...createDemoStudentDashboard().activities[0], origin:"teacher_assigned", activityStatus:"not_started", isRecent:true } as const;
  assert.equal(isNewAssignment(activity), true);
  assert.equal(isNewAssignment({...activity,isRecent:false}), false);
  assert.equal(isNewAssignment({...activity,origin:"student_selected"}), false);
  assert.equal(isNewAssignment({...activity,activityStatus:"in_progress"}), false);
  assert.equal(isNewAssignment({...activity,activityStatus:"completed"}), false);
});

test("expose exactement les sept opérations officielles pour chaque activité", () => {
  assert.equal(DEMO_INTELLECTUAL_OPERATIONS.length, 7);
  assert.deepEqual(DEMO_INTELLECTUAL_OPERATIONS.map(({ label }) => label), [
    "Situer dans le temps et dans l’espace", "Établir des faits", "Dégager des différences et des similitudes", "Déterminer des causes et des conséquences", "Déterminer des changements et des continuités", "Mettre en relation des faits", "Établir des liens de causalité",
  ]);
  assert.equal(createDemoStudentDashboard().activities.every(({ operations }) => operations.length === 7), true);
});

test("utilise uniquement les connaissances du catalogue canonique", () => {
  const canonical = new Set(ACTE_UNION_HISTORICAL_KNOWLEDGE.map(({ id }) => id));
  for (const activity of createDemoStudentDashboard().activities) {
    assert.equal(activity.historicalKnowledgeIds.every((id) => canonical.has(id as never)), true);
    assert.equal(activity.historicalKnowledge.every(({ id }) => canonical.has(id as never)), true);
  }
});

test("attend la fin de l’activité pour montrer le bilan", () => {
  const activity = getSelectedActivity(createDemoStudentDashboard());
  assert.equal(activity.summary.state, "pending");
  assert.deepEqual(activity.summary.strengths, []);
  assert.match(viewSource, /showReport = completed && showSelectedReport/);
  assert.match(viewSource, /showReport && <SummaryPanel/);
});

test("présente un bilan structuré après la fin sans avertissement local dans l’interface", () => {
  const completed = createDemoStudentDashboard().activities.find(({ activityStatus }) => activityStatus === "completed");
  assert.ok(completed);
  assert.equal(completed.summary.state, "local_demo_structured");
  assert.ok(completed.summary.strengths.length > 0);
  assert.doesNotMatch(completed.summary.strengths.join(" "), /local|remplacer/i);
  assert.doesNotMatch(viewSource, /aucune analyse pédagogique réelle/);
});

test("propose une consolidation seulement pour une difficulté persistante", () => {
  assert.doesNotMatch(viewSource, /title: "Les connaissances travaillées"/);
  assert.match(viewSource, /consolidationStatuses = new Set\(\["needs_work"\]\)/);
  assert.match(viewSource, /hasActionableConsolidation \? getConsolidationSessionUrl/);
  assert.match(reportSource, /titles\.length \?[\s\S]*?: focus\.length \?[\s\S]*?consolidationHref && <Link/);
  assert.match(reportSource, /Commencer l’activité de consolidation/);
  assert.match(cssSource, /\.history-focus \.consolidation-action/);
});

test("présente une seule stratégie prioritaire avec un ton direct", () => {
  assert.match(viewSource, /\[\.\.\.new Set\(consolidationTargets\)\]\.slice\(0, 1\)/);
  assert.match(reportSource, /conciseStrategy\(strategy\)/);
  assert.doesNotMatch(reportSource, /Difficulté observée|À vérifier/);
});

test("conserve une identité précise pour la stratégie qui associe les dates aux événements", () => {
  assert.equal(getConsolidationStrategyKey("Associer chaque date à son événement\nQuestion\nUne question\nÀ vérifier\nUne date\nComment progresser\nUn conseil"), "date-event");
});

test("ne propose aucune consolidation sans stratégie concrète", () => {
  assert.match(viewSource, /const hasActionableConsolidation = confirmedTargets\.length > 0 && consolidationEntries\.length > 0/);
  assert.match(viewSource, /const consolidationHref = hasActionableConsolidation \?/);
  assert.match(viewSource, /strategy=\{strategy\} consolidationHref=\{consolidationHref\}/);
});

test("révèle progressivement le bilan après le lien de fin de séance", () => {
  assert.match(viewSource, /searchParams\.get\("reveal"\) === "bilan"/);
  assert.match(cssSource, /@keyframes bilan-writing/);
  assert.match(cssSource, /prefers-reduced-motion:reduce/);
});

test("intègre la progression d’une consolidation sans effacer le bilan précédent", () => {
  const completed = createDemoStudentDashboard().activities.find(({ activityStatus }) => activityStatus === "completed");
  assert.ok(completed?.summary.consolidationProgress);
  assert.equal(completed.summary.consolidationProgress.previousLevel, "À consolider");
  assert.equal(completed.summary.consolidationProgress.currentLevel, "En progression");
  assert.equal(completed.summary.consolidationProgress.source, "teacher_assigned");
  assert.equal(completed.operations.find(({ id }) => id === "establish_facts")?.status, "mastered");
  assert.equal(completed.operations.find(({ id }) => id === "causes_and_consequences")?.status, "consolidate");
  assert.equal(completed.historicalKnowledge[0].status, "mastered");
  assert.match(viewSource, /Stratégie réussie/);
  assert.match(viewSource, /Assignée par l’enseignant/);
  assert.match(viewSource, /<details className="history-progress-note">/);
});

test("n’ajoute aucun appel IA, externe ou persistance", () => {
  const combined = [viewSource, reportSource, pageSource, providerSource].join("\n");
  assert.doesNotMatch(combined, /fetch\(|openai|anthropic|generateText|streamText|chat\.completions|responses\.create|postgres|prisma/i);
});

test("interdit explicitement le fournisseur local en production", async () => {
  const previousNodeEnv = Object.getOwnPropertyDescriptor(process.env, "NODE_ENV");
  Object.defineProperty(process.env, "NODE_ENV", { configurable: true, enumerable: true, value: "production", writable: true });
  try {
    await assert.rejects(
      () => new LocalDemoStudentDashboardProvider().getForAnonymousStudent("anonymous-test-student"),
      /disabled in production/,
    );
  } finally {
    if (previousNodeEnv) Object.defineProperty(process.env, "NODE_ENV", previousNodeEnv);
    else Reflect.deleteProperty(process.env, "NODE_ENV");
  }
});

test("selectedActivityId actualise toutes les sections", () => {
  const first = createDemoStudentDashboard("demo-activity-acte-union");
  const second = createDemoStudentDashboard("demo-activity-industrialisation");
  const completed = createDemoStudentDashboard("demo-activity-completed");
  assert.equal(first.selectedActivityId, "demo-activity-acte-union");
  assert.equal(second.selectedActivityId, "demo-activity-industrialisation");
  assert.notEqual(getSelectedActivity(first).activityTitle, getSelectedActivity(second).activityTitle);
  assert.notDeepEqual(getSelectedActivity(first).operations, getSelectedActivity(second).operations);
  assert.notDeepEqual(getSelectedActivity(first).historicalKnowledge, getSelectedActivity(second).historicalKnowledge);
  assert.notDeepEqual(getSelectedActivity(first).summary, getSelectedActivity(completed).summary);
});

test("persiste uniquement l’identifiant d’activité dans l’URL", () => {
  const url = getActivityDashboardUrl("demo-activity-industrialisation");
  assert.equal(url, "/eleve/tableau-de-bord?activity=demo-activity-industrialisation#activite");
  assert.doesNotMatch(url, /title|titre|Révision|code|student/);
  assert.match(pageSource, /searchParams: Promise<\{ activity\?: string; matiere\?: string \}>/);
});

test("replie un identifiant inconnu vers l’activité par défaut", () => {
  const data = createDemoStudentDashboard("activité-inconnue");
  assert.equal(data.selectedActivityId, data.defaultActivityId);
  assert.equal(getSelectedActivity(data).id, data.defaultActivityId);
});

test("préserve les modes clair et sombre avec la palette approuvée", () => {
  assert.match(cssSource, /--light-page:#f4efe6/);
  assert.match(cssSource, /--light-surface:#fffdf8/);
  assert.match(cssSource, /--light-text:#102c45/);
  assert.match(cssSource, /\[data-theme="dark"\] \.student-dashboard/);
  assert.match(viewSource, /<ThemeToggle/);
});

test("les trois cartes ont chacune une couleur en mode clair et sombre", () => {
  for (const name of ["card", "success", "focus"]) {
    assert.ok(cssSource.includes(".history-" + name + " {"));
    assert.ok(cssSource.includes('[data-theme="dark"] .history-' + name));
  }
});

test("intègre le conseil de lecture et les éléments oubliés dans les éléments à consolider", () => {
  assert.match(viewSource, /consolidationEntries = \[\.\.\.new Set\(consolidationTargets\)\]\.slice\(0, 1\)/);
  assert.match(viewSource, /confirmedTargets\.length \? activity\.summary\.consolidationTargets\.filter/);
  assert.doesNotMatch(viewSource, /confirmedTargets\.map\(\(\{ label \}\) => label\)/);
  assert.match(viewSource, /\^Décomposer la consigne/);
  assert.match(reportSource, /Les connaissances à revoir/);
  assert.doesNotMatch(viewSource, /<p className="summary-reading-advice"/);
  assert.doesNotMatch(viewSource, /unansweredElementExample/);
});

test("le bilan présente au plus trois réussites distinctes, sans reprendre les citations", () => {
  assert.deepEqual(conciseStrengths(["Comparer\nTu peux garder « exemple ».", "Comparer\nEncore.", "Établir un fait. Autre phrase.", "Autre réussite"]), ["Comparer", "Établir un fait.", "Autre réussite"]);
  assert.deepEqual(conciseStrengths(["", "   "]), []);
  assert.match(reportSource, /conciseStrengths\(/);
});

test("présente seulement la première phrase des anciens conseils", () => {
  assert.equal(conciseStrategy("Situer\nQuestion\nQ1\nÀ vérifier\nLa date.\nComment progresser\nAssocie chaque date à un fait. Vérifie l’ordre."), "Associe chaque date à un fait.");
  assert.equal(conciseStrategy("Comparer\nDifficulté observée\nCritère\nComment travailler cette opération\nPour réaliser cette opération, choisis un critère."), "Choisis un critère.");
  assert.equal(conciseStrategy("Vérifie la date. Relis le texte."), "Vérifie la date.");
  assert.doesNotMatch(reportSource, /<SummaryEntry/);
});

test("compacte le bilan et annonce les notions abordées", () => {
  assert.match(viewSource, /Notions abordées dans cette activité/);
  assert.doesNotMatch(viewSource, /Notions traitées dans cette activité/);
  assert.match(reportSource, /priorities.map\(item => item.focus\)[^;]+slice\(0, 2\)/);
  assert.doesNotMatch(reportSource, /Voir un exemple de bonne réponse|Mon truc pour progresser/);
});

test("retire le cercle décoratif de la carte d’activité", () => {
  assert.doesNotMatch(cssSource, /\.main-activity-card::after/);
  assert.doesNotMatch(cssSource, /#c9a15e33/);
});

test("réserve l’étoile de Mes activités à la dernière activité publiée", () => {
  assert.match(viewSource, /activity\.isRecent \? "★" : ""/);
  assert.match(viewSource, /activity-row-icon-empty/);
  assert.match(cssSource, /\.activity-row-icon-empty\{visibility:hidden\}/);
  assert.doesNotMatch(viewSource, /className="activity-row-icon" aria-hidden="true">★/);
  assert.match(databaseProviderSource, /\.map\(\(row, index\) => \(\{ \.\.\.toStudentActivity\(row\), isRecent: index === 0 \}\)\)/);
});

test("place une activité assignée non terminée dans la carte principale avant la dernière activité complétée", () => {
  const completed = createDemoStudentDashboard().activities.find(({ activityStatus }) => activityStatus === "completed")!;
  const assigned = createDemoStudentDashboard().activities.find(({ activityStatus }) => activityStatus === "not_started")!;
  const ordered = prioritizeDashboardActivities([completed, assigned]);

  assert.equal(ordered[0]?.id, assigned.id);
  assert.equal(ordered[1]?.id, completed.id);
});

test("le bilan réunit les précisions et leur action dans la carte des points à améliorer", () => {
  assert.match(cssSource, /\.history-grid \{ display:grid; grid-template-columns:minmax[^;]+minmax/);
  assert.match(reportSource, /Ce que tu as compris[\s\S]+Les connaissances à revoir/);
  assert.match(pageSource, /dashboardRevisions[\s\S]+map\(r=>r.title\)/);
  const card = reportSource.split('className="history-card history-focus"')[1].split("</article>")[0];
  assert.match(card, /Les connaissances à revoir[\s\S]+revisionFocus/);
  const [targeted, fallback] = card.split(": focus.length ?");
  assert.match(targeted, /titles.length \?[\s\S]+titles\.map[\s\S]+revisionHref &&[\s\S]+Je t’ai préparé une courte révision d’environ [^>]+>5 minutes<\/strong> pour consolider ces connaissances\.[\s\S]+href=\{revisionHref\}[\s\S]+Commencer ma révision/);
  assert.doesNotMatch(targeted, /focus.map|consolidationHref/);
  assert.match(fallback, /focus.map[\s\S]+consolidationHref[\s\S]+Aucun point précis/);
  assert.doesNotMatch(reportSource, /history-revision|Pour t’aider, nous allons retravailler|réponds à trois|Complète les phrases|Ta note|workbook/);
  assert.match(viewSource, /encodeURIComponent\(activity.id\)/);
});

test("rend la page responsive, zoomable et accessible", () => {
  assert.match(cssSource, /overflow-x:hidden/);
  assert.match(cssSource, /@media \(max-width:1050px\)/);
  assert.match(cssSource, /@media \(max-width:720px\)/);
  assert.match(cssSource, /min-height:44px/);
  assert.match(cssSource, /prefers-reduced-motion:reduce/);
  assert.match(viewSource, /aria-current=/);
  assert.match(viewSource, /aria-label="Activité sélectionnée"/);
});

test("les opérations offrent un conseil et un exemple sans diagnostic de maîtrise", () => {
  assert.match(reportSource, /export function GuidanceContent/);
  assert.match(reportSource, /operationTip\(id\)/);
  assert.match(reportSource, /Exemple · Question \{sample.number\}/);
  assert.doesNotMatch(reportSource, /counts|À retravailler|PROGRESS_STATUS_LABELS|a-distribution/);
});

test("aligne les connaissances à la suite sans étirer les rangées", () => {
  assert.match(cssSource, /\.knowledge-list \{[^}]*align-content:start; grid-auto-rows:max-content;/);
});

test("détecte le débordement et la fin de la liste des connaissances", () => {
  assert.deepEqual(getKnowledgeScrollState(0, 294, 504), { hasOverflow: true, isAtEnd: false });
  assert.deepEqual(getKnowledgeScrollState(210, 294, 504), { hasOverflow: true, isAtEnd: true });
  assert.deepEqual(getKnowledgeScrollState(0, 294, 250), { hasOverflow: false, isAtEnd: true });
});

test("avance la liste sans dépasser sa fin", () => {
  assert.equal(getNextKnowledgeScrollTop(0, 294, 700), 258.72);
  assert.equal(getNextKnowledgeScrollTop(390, 294, 700), 406);
});

test("conserve un bouton de défilement utilisable au clavier", () => {
  assert.match(knowledgeScrollSource, /<button[\s\S]*?type="button"[\s\S]*?aria-label="Voir les autres connaissances"/);
  assert.match(knowledgeScrollSource, /hasOverflow && !isAtEnd/);
  assert.match(knowledgeScrollSource, /Toutes les connaissances sont affichées/);
  assert.match(knowledgeScrollSource, /prefers-reduced-motion: reduce/);
});

test("compacte réellement la zone supérieure sans transformation globale", () => {
  assert.match(cssSource, /@media \(min-width:721px\) and \(max-height:680px\)/);
  assert.match(cssSource, /\.history-action \{[^}]*min-height:46px/);
  assert.match(cssSource, /\.history-feature \{[^}]*display:flex/);
  assert.doesNotMatch(cssSource, /transform:scale\(/);
});

test("prend en charge les titres personnalisés longs sans troncature", () => {
  const activity = { ...getSelectedActivity(createDemoStudentDashboard()), activityTitle: "Révision préparatoire approfondie avant la première évaluation de la séquence" };
  assert.ok(activity.activityTitle.length > 60);
  assert.match(cssSource, /\.history-body \{[^}]*overflow-wrap:anywhere/);
  assert.doesNotMatch(cssSource, /line-clamp/);
  assert.match(viewSource, /\{activity\.activityTitle\}/);
});

test("applique un fond crème à l’avatar sombre sans modifier le mode clair", () => {
  assert.match(cssSource, /\.welcome-portrait \{[^}]*background:var\(--navy\)/);
  assert.match(cssSource, /\[data-theme="dark"\] \.welcome-portrait \{[^}]*background:#f3e6cf/);
  assert.match(viewSource, /src="\/logos\/socrato-logo-blanc\.png"[^>]*className="welcome-portrait-light"/);
  assert.match(viewSource, /src="\/logos\/socrato-logo-v2\.png"[^>]*className="welcome-portrait-dark"/);
  assert.match(cssSource, /\.welcome-portrait-dark \{[^}]*display:none/);
  assert.match(cssSource, /\[data-theme="dark"\] \.welcome-portrait-light \{[^}]*display:none/);
  assert.match(cssSource, /\[data-theme="dark"\] \.welcome-portrait-dark \{[^}]*display:block/);
  assert.doesNotMatch(cssSource, /\[data-theme="light"\] \.welcome-portrait/);
});

test("conserve les trois zones équilibrées de l’en-tête et son titre principal", () => {
  assert.match(viewSource, /className="brand-lockup"/);
  assert.match(viewSource, /className="hero-title-block"/);
  assert.match(viewSource, /<ThemeToggle \/>/);
  assert.match(viewSource, /<h1>\{DASHBOARD_LABELS\.title\}<\/h1>/);
  assert.match(cssSource, /\.dashboard-hero \{[^}]*height:130px/);
  assert.match(cssSource, /\.dashboard-body \{[^}]*padding:18px var\(--dashboard-gutter\) 26px/);
});

test("aligne toutes les sections sur un conteneur horizontal responsive", () => {
  assert.match(cssSource, /--dashboard-gutter:clamp\(16px,3\.2vw,56px\)/);
  assert.match(cssSource, /\.student-dashboard,\.student-dashboard \* \{[^}]*box-sizing:border-box/);
  assert.match(cssSource, /\.dashboard-hero-content \{[^}]*width:100%[^}]*max-width:1440px[^}]*padding:8px var\(--dashboard-gutter\)/);
  assert.match(cssSource, /\.dashboard-body \{[^}]*width:100%[^}]*max-width:1440px[^}]*padding:18px var\(--dashboard-gutter\) 26px/);
  assert.doesNotMatch(cssSource, /\.dashboard-body \{[^}]*width:min\(100% -/);
});

test("reprend la typographie de la marque pour le titre historique", () => {
  assert.match(cssSource, /\.brand-name \{[^}]*font-family:var\(--font-cormorant\)/);
  assert.match(cssSource, /\.history-feature-copy h2 \{[^}]*var\(--font-cormorant\)/);
  assert.match(cssSource, /\.student-dashboard \{[^}]*font-family:var\(--font-geist-sans\)/);
});

test("filtre les opérations et connaissances non travaillées dans la présentation", () => {
  const operations = getSelectedActivity(createDemoStudentDashboard()).operations;
  const knowledge = getSelectedActivity(createDemoStudentDashboard()).historicalKnowledge;
  assert.equal(operations.some(({ status }) => status === "not_assessed"), true);
  assert.equal(knowledge.some(({ status }) => status === "not_assessed"), true);
  assert.equal(getWorkedOperations(operations).some(({ status }) => status === "not_assessed"), false);
  assert.equal(getWorkedHistoricalKnowledge(knowledge).some(({ status }) => status === "not_assessed"), false);
});

test("conserve visibles les trois statuts réellement travaillés", () => {
  const statuses = new Set(getWorkedOperations(getSelectedActivity(createDemoStudentDashboard("demo-activity-acte-union")).operations).map(({ status }) => status));
  assert.deepEqual(statuses, new Set(["mastered", "consolidate", "needs_work", "covered"]));
});

test("ne propose pas de modelage dans le bilan vide", () => {
  const unstarted = getSelectedActivity(createDemoStudentDashboard("demo-activity-industrialisation"));
  assert.equal(getWorkedOperations(unstarted.operations).length, 0);
  assert.equal(getWorkedHistoricalKnowledge(unstarted.historicalKnowledge).length, 0);
  assert.doesNotMatch(reportSource, /<OperationAdvice/);
  assert.match(viewSource, /activity.summary.state === "pending"/);
  assert.doesNotMatch(viewSource, /Tes connaissances travaillées apparaîtront ici au fil de l’activité/);
});

test("la carte annonce les notions tandis que le bilan conserve les connaissances évaluées", () => {
  const activity = getSelectedActivity(createDemoStudentDashboard("demo-activity-acte-union"));
  assert.equal(activity.historicalKnowledgeIds.length, 4);
  assert.equal(activity.historicalKnowledge.length, 4);
  assert.equal(getWorkedHistoricalKnowledge(activity.historicalKnowledge).length, 4);
  assert.match(viewSource, /coveredNotions\.length/);
  assert.doesNotMatch(viewSource, /<KnowledgeResults/);
  assert.doesNotMatch(viewSource, /showCompletePortrait/);
  assert.doesNotMatch(viewSource, /activity\.historicalKnowledgeIds\.length/);
});

test("navigue vers la page 3 avec identifiant et contexte autorisé", () => {
  const activity = getSelectedActivity(createDemoStudentDashboard("demo-activity-acte-union"));
  assert.equal(activity.actionHref, getLearningSessionUrl(activity.id, "acte-union", "teacher-assigned"));
  assert.match(activity.actionHref, /^\/eleve\/activite\/demo-activity-acte-union\?/);
  assert.doesNotMatch(activity.actionHref, /Révision avant/);
});

test("le retour de la page 3 restaure l’activité sélectionnée", () => {
  const sessionProvider = readFileSync("lib/student-learning-session/demo-provider.ts", "utf8");
  assert.match(sessionProvider, /getDashboardUrl\(notionId, requestedMode, activityId\)/);
  assert.equal(getActivityDashboardUrl("demo-activity-acte-union"), "/eleve/tableau-de-bord?activity=demo-activity-acte-union#activite");
});

test("conserve l’identité visuelle et la hiérarchie du modèle", () => {
  assert.match(viewSource, /dashboard-hero/);
  assert.match(viewSource, /nouvelle activité/);
  assert.match(reportSource, /Mon bilan/);
  assert.doesNotMatch(reportSource, /Mes opérations intellectuelles/);
  assert.doesNotMatch(viewSource, /DASHBOARD_LABELS\.knowledge/);
  assert.match(viewSource, /DASHBOARD_LABELS\.activities/);
  assert.match(cssSource, /\.history-feature \{[^}]*montrealfin1800[^}]*box-shadow/);
});

test("résume les notions d’une activité par leurs bornes historiques", () => {
  assert.deepEqual(getNotionsHistoricalPeriod(["migrations", "industrie-forestiere"]), { startYear: 1840, endYear: 1896 });
  assert.deepEqual(getNotionsHistoricalPeriod(["acte-union"]), { startYear: 1840, endYear: 1896 });
  assert.deepEqual(getNotionsHistoricalPeriod([]), { displayLabel: "Histoire du Québec et du Canada" });
});

test("sépare les activités visibles des bilans, dans l’ordre de fin, sans dupliquer la carte principale", () => {
  const { activities } = createDemoStudentDashboard();
  const completed = activities.find(a => a.activityStatus === "completed")!;
  const started = activities.find(a => a.activityStatus === "in_progress")!;
  const next = activities.find(a => a.activityStatus === "not_started")!;
  const latest = { ...completed, id:"latest", completedAt:"2026-12-12T02:00:00Z" };
  const earlier = { ...completed, id:"earlier", completedAt:"2026-12-11T21:00:00Z" };
  const source = [completed, earlier, next, latest, started];
  const { active, archived } = dashboardLists(source, next.id);
  assert.deepEqual(active, [started]);
  assert.deepEqual(archived, [latest, earlier, completed]);
  assert.deepEqual(dashboardLists(source, completed.id).active, [next, started]);
  assert.equal(archiveDate(latest), "Terminée le 11 déc. 2026");
  assert.equal(archiveDate(completed), "Publiée le " + completed.publicationDate);
  assert.deepEqual(dashboardLists([started], started.id), {active:[], archived:[]});
  assert.equal(getHistoryReportUrl("a/b"), "/eleve/tableau-de-bord?matiere=histoire&activity=a%2Fb#bilan");
  assert.match(viewSource, /<details className="history-archive"[^>]*>/);
  assert.match(viewSource, /Revoir mon bilan/);
});

test("les deux colonnes apparaissent pour une assignation individuelle active seulement", () => {
  const { activities } = createDemoStudentDashboard();
  const group = activities.find(a => a.activityStatus === "in_progress")!;
  const featured = activities.find(a => a.activityStatus === "not_started")!;
  const personal = { ...group, id: "activité-ciblée", individual: true };
  const completed = { ...personal, activityStatus: "completed" as const };
  assert.equal(assignmentColumns([group], featured), null);
  assert.equal(assignmentColumns([group], completed), null);
  assert.deepEqual(assignmentColumns([group, personal], featured), { groups: [group], individual: [personal] });
  assert.deepEqual(assignmentColumns([group], personal), { groups: [group], individual: [personal] });
  assert.deepEqual(assignmentColumns([personal], featured), { groups: [featured], individual: [personal] });
  assert.deepEqual(assignmentColumns([], personal), { groups: [], individual: [personal] });
});

test("les cinq derniers bilans, la liste complète et le filtre conservent l’ordre de fin", () => {
  const activity = createDemoStudentDashboard().activities.find(a => a.activityStatus === "completed")!;
  const items = Array.from({length: 7}, (_,i) => ({
    ...activity, id: String(i), historicalPeriod: i < 5 ? {startYear:1896, endYear:1945} : {startYear:1840, endYear:1896},
  }));
  assert.deepEqual(archiveView(items,false,"1840–1896").visible,items.slice(0,5));
  assert.deepEqual(archiveView(items,true,"").visible,items);
  assert.deepEqual(archiveView(items,true,"").periods,["1840–1896","1896–1945"]);
  assert.deepEqual(archiveView(items,true,"1840–1896").visible,items.slice(5));
  assert.equal(archiveView(items.slice(0,5),false,"").canExpand,false);
});
