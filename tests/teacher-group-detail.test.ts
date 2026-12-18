import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { studentProgressPercentage, filterTeacherGroupStudents, isAuthorizedLocalTeacherGroupContext, isSafeTeacherContextId, LocalTeacherGroupDetailProvider, TEACHER_GROUP_STATE_LABELS, createTeacherGroupDetailViewModel, isLocalTeacherGroupDetailEnabled } from "../lib/teacher-group-detail/index.ts";

const routeSource = readFileSync("app/teacher/activities/[activityId]/groups/[groupId]/page.tsx", "utf8");
const viewSource = readFileSync("app/teacher/activities/[activityId]/groups/[groupId]/teacher-group-detail-view.tsx", "utf8");
const cssSource = readFileSync("app/teacher/activities/[activityId]/groups/[groupId]/teacher-group-detail.css", "utf8");
const providerSource = readFileSync("lib/teacher-group-detail/local-provider.ts", "utf8");
const storedStudentRouteSource = readFileSync("app/teacher/groups/[groupId]/students/[studentId]/page.tsx", "utf8");
const accessCodesRouteSource = readFileSync("app/teacher/groups/[groupId]/codes/page.tsx", "utf8");
const storedGroupsServerSource = readFileSync("lib/server/teacher-groups.ts", "utf8");

async function localViewModel() {
  const record = await new LocalTeacherGroupDetailProvider("test").getGroupDetail("activity-revision-01", "group-demo-401");
  assert.ok(record);
  return createTeacherGroupDetailViewModel(record);
}

test("protège la route locale et valide les deux identifiants côté serveur", () => {
  assert.match(routeSource, /if \(!isLocalTeacherGroupDetailEnabled\(\)\) notFound\(\)/);
  assert.match(routeSource, /isSafeTeacherContextId\(activityId\).*isSafeTeacherContextId\(groupId\)/);
  assert.match(routeSource, /if \(!record\) notFound\(\)/);
  assert.equal(isSafeTeacherContextId("activity-revision-01"), true);
  assert.equal(isSafeTeacherContextId("../secret"), false);
  assert.equal(isAuthorizedLocalTeacherGroupContext("activity-revision-01", "group-demo-401"), true);
  assert.equal(isAuthorizedLocalTeacherGroupContext("activity-revision-01", "group-demo-999"), false);
});

test("le fournisseur local échoue fermé en production et replie les contextes inconnus", async () => {
  assert.equal(isLocalTeacherGroupDetailEnabled("production"), false);
  await assert.rejects(() => new LocalTeacherGroupDetailProvider("production").getGroupDetail("activity-revision-01", "group-demo-401"), /disabled in production/);
  assert.equal(await new LocalTeacherGroupDetailProvider("test").getGroupDetail("unknown", "group-demo-401"), null);
});

test("fournit le groupe 401 et six identités explicitement fictives", async () => {
  const data = await localViewModel();
  assert.equal(data.activityTitle, "Révision avant l’évaluation 1");
  assert.equal(data.groupName, "Groupe fictif 401");
  assert.equal(data.completedStudentCount, 21);
  assert.equal(data.targetedStudentCount, 24);
  assert.equal(data.participationPercentage, 88);
  assert.equal(data.students.length, 6);
  assert.deepEqual(data.students.map(({ displayLabel }) => displayLabel), ["Liam B. (fictif)", "Maya L. (fictive)", "Sofia P. (fictive)", "Émile R. (fictif)", "Nora T. (fictive)", "Adam C. (fictif)"]);
  assert.ok(data.students.every(({ displayLabel }) => /\(ficti(?:f|ve)\)$/.test(displayLabel)));
});

test("compose la synthèse depuis les données et conserve le retour contextuel", async () => {
  const data = await localViewModel();
  assert.equal(data.socratoSummaryText, "Le groupe maîtrise généralement les connaissances ciblées. La justification à l’aide des documents demeure le principal défi.");
  assert.equal(data.returnHref, "/teacher?activity=activity-revision-01");
  assert.doesNotMatch(viewSource, /Le groupe maîtrise généralement|principal défi/);
  assert.match(viewSource, /href=\{displayData\.returnHref\}>← Retour à l’espace enseignant/);
});

test("combine les filtres de priorité et d’état avec un état vide", async () => {
  const { students } = await localViewModel();
  assert.equal(filterTeacherGroupStudents(students, "all", "all").length, 6);
  assert.deepEqual(filterTeacherGroupStudents(students, "high", "completed").map(({ displayLabel }) => displayLabel), ["Liam B. (fictif)", "Maya L. (fictive)"]);
  assert.deepEqual(filterTeacherGroupStudents(students, "high", "in_progress").map(({ displayLabel }) => displayLabel), ["Sofia P. (fictive)"]);
  assert.equal(filterTeacherGroupStudents(students, "high", "not_started").length, 0);
  assert.match(viewSource, /Aucun élève ne correspond à ces filtres/);
});

test("inclut chaque élève une seule fois même si plusieurs activités sont en cours", async () => {
  const { students } = await localViewModel();
  const personal = { id: "personal-1", title: "Révision personnalisée", personal: true, publishedDate: "16/12/2026", progressPercentage: studentProgressPercentage(false, 2, 9) };
  const group = { ...personal, id: "group-1", personal: false, progressPercentage: studentProgressPercentage(false, 4, 5) };
  const rows = [
    { ...students[0], activityState: "not_started" as const, ongoingActivities: [personal] },
    { ...students[1], activityState: "completed" as const, ongoingActivities: [group, personal] },
    { ...students[2], activityState: "in_progress" as const, ongoingActivities: [group] },
    { ...students[3], activityState: "not_started" as const, ongoingActivities: [] },
  ];
  const active = filterTeacherGroupStudents(rows, "all", "in_progress");
  assert.equal(active.length, 3);
  assert.deepEqual(active.find(s => s.id === rows[1].id)?.ongoingActivities?.map(a => a.progressPercentage), [80, 22]);
  assert.deepEqual(filterTeacherGroupStudents(rows, "all", "group_in_progress"), [rows[2]]);
  assert.equal(studentProgressPercentage(false, 0, 9), 0);
  assert.equal(studentProgressPercentage(false, 9, 9), 99);
  assert.equal(studentProgressPercentage(true, 9, 9), 100);
});

test("la liste vérifie la dernière session et les affectations avant de montrer la progression", () => {
  const query = storedGroupsServerSource.split("as items")[1].split(") ongoing on true")[0];
  assert.match(query, /distinct on \(sp.activity_id\)[\s\S]*sp.student_id = s.id and sp.group_id = g.id[\s\S]*order by sp.activity_id, sp.updated_at desc/);
  assert.match(query, /a.teacher_id = g.teacher_id/);
  assert.match(query, /a.publication_status = 'published' and latest.state = 'in_progress'/);
  assert.match(query, /aga.id = 'personal-' \|\| a.id \|\| '-' \|\| s.id/);
  assert.match(query, /not exists .*student_outcomes/);
  assert.match(viewSource, /ongoingActivities.map/);
  assert.match(viewSource, /encodeURIComponent\(activity.id\)/);
  assert.match(storedGroupsServerSource, /student.activity_id !== activityId/);
});

test("présente les trois états et les deux priorités sans détail pédagogique excessif", async () => {
  const data = await localViewModel();
  assert.deepEqual(TEACHER_GROUP_STATE_LABELS, { completed: "Terminée", in_progress: "En cours", not_started: "Non commencée" });
  assert.deepEqual(new Set(data.students.map(({ priority }) => priority)), new Set(["high", "normal"]));
  assert.doesNotMatch(JSON.stringify(data.students), /historicalKnowledge|intellectualOperation|conversation|transcript|studentResponse|messageHistory/i);
  assert.match(viewSource, /Priorité élevée.*Suivi normal/);
});

test("n’active aucun faux lien vers un élève", async () => {
  const data = await localViewModel();
  assert.equal(data.students[0].studentDetailHref, "/teacher/activities/activity-revision-01/groups/group-demo-401/students/student-demo-a17");
  assert.ok(data.students.slice(1).every(({ studentDetailHref }) => studentDetailHref === undefined));
  assert.match(viewSource, /if \(student\.studentDetailHref\) return <Link/);
  assert.match(viewSource, /disabled aria-disabled="true" aria-label=\{`\$\{label\} — Fonction à venir`\}/);
  assert.doesNotMatch(viewSource, /href="#"|\/students\/student-demo/);
});

test("relie les vrais élèves à une fiche individuelle protégée", () => {
  assert.match(storedGroupsServerSource, /studentDetailHref: `\/teacher\/groups\/\$\{encodeURIComponent\(groupId\)\}\/students\/\$\{encodeURIComponent\(student\.id\)\}`/);
  assert.match(viewSource, /if \(student\.studentDetailHref\) return <Link className="group-student-detail" href=\{student\.studentDetailHref\}/);
  assert.match(storedStudentRouteSource, /requireTeacherActor\(\)/);
  assert.match(storedStudentRouteSource, /getStoredTeacherStudentDetail\(teacher, groupId, studentId\)/);
  assert.match(storedGroupsServerSource, /g\.teacher_id = \$\{teacher\.id\}/);
  assert.match(storedGroupsServerSource, /s\.id = \$\{studentId\} and g\.id = \$\{groupId\}/);
  assert.match(storedStudentRouteSource, /Bilan et recommandations de Socrato/);
  assert.match(storedStudentRouteSource, /Ce que tu as bien réussi/);
  assert.match(storedStudentRouteSource, /Aucun point fort confirmé pour cette activité/);
  assert.match(storedStudentRouteSource, /Éléments à consolider/);
  assert.match(storedStudentRouteSource, /function TeacherStrategyEntry/);
  assert.match(storedStudentRouteSource, /parts\.indexOf\("Question"\)/);
  assert.match(storedStudentRouteSource, /parts\.indexOf\("À vérifier"\)/);
  assert.match(storedStudentRouteSource, /<b>Pour progresser<\/b>/);
  assert.match(storedStudentRouteSource, /Opérations intellectuelles/);
  assert.doesNotMatch(storedStudentRouteSource, /<h2[^>]*>Connaissances historiques<\/h2>/);
  assert.match(storedGroupsServerSource, /sp\.operation_results, sp\.historical_knowledge_results/);
});

test("résume la raison du suivi dans la liste et évite une consolidation redondante dans la fiche", () => {
  assert.match(storedGroupsServerSource, /const priorityLabel = \(primaryTarget \?\? readingAdvice\)\?\.split\("\\n", 1\)\[0\]/);
  assert.match(storedGroupsServerSource, /`À retravailler : \$\{priorityLabel\}\.`/);
  assert.doesNotMatch(storedStudentRouteSource, /Préparer une activité de consolidation|stored-consolidation-form|assignPersonalizedConsolidation/);
});

test("ne crée pas une priorité enseignante sans stratégie pédagogique concrète", () => {
  assert.match(storedGroupsServerSource, /const assessment = primaryTarget \|\| readingAdvice/);
  assert.match(storedGroupsServerSource, /Aucune intervention prioritaire n’est requise pour le moment/);
});

test("ouvre le créateur complet pour une consolidation assignée à un seul élève", () => {
  assert.match(viewSource, /Bilan<\/th><th scope="col">Assigner une activité/);
  assert.match(viewSource, />Assigner une activité <span aria-hidden="true">→<\/span>/);
  assert.match(viewSource, /new URLSearchParams\(\{ consolidationStudent: student\.id, consolidationGroup: groupId \}\)/);
  assert.match(viewSource, /new URLSearchParams\(\{ student: student\.id, group: groupId \}\)/);
  assert.match(viewSource, /Activité de révision/);
  assert.match(viewSource, /Guidage d’une opération intellectuelle/);
  assert.match(viewSource, /displayData\.source === "server" \? <StudentConsolidationAction/);
});

test("ne mélange jamais les résultats du navigateur avec une activité persistée au serveur", () => {
  assert.match(viewSource, /data\.source === "server" \|\| !\/\^activity-local-/);
});

test("charge la page des codes sans calculer tout le portrait pédagogique du groupe", () => {
  assert.match(accessCodesRouteSource, /getStoredTeacherGroupIdentity\(teacher\.id, groupId\)/);
  assert.doesNotMatch(accessCodesRouteSource, /getStoredTeacherGroupDetail/);
  assert.match(storedGroupsServerSource, /select g\.id, g\.display_name as name[\s\S]*where g\.id = \$\{groupId\} and g\.teacher_id = \$\{teacherId\}/);
});

test("rend le contrat principal accessible, thémable et responsive", () => {
  assert.match(viewSource, /<header className="group-detail-topbar"><Link[^>]*>← Retour à l’espace enseignant<\/Link><div className="group-detail-heading"><h1 id="group-detail-title">\{displayData\.groupName\}<\/h1><p>\{displayData\.activityTitle\}<\/p><\/div><ThemeToggle \/><\/header>/);
  assert.doesNotMatch(viewSource, /<section className="group-detail-hero">[\s\S]*displayData\.groupName|<section className="group-detail-hero">[\s\S]*displayData\.activityTitle/);
  assert.match(viewSource, /completedStudentLabel[\s\S]*className="group-participation-summary"[^>]*>[\s\S]*completedStudentLabel[\s\S]*sur[\s\S]*displayData\.targetedStudentCount[\s\S]*ont terminé/);
  assert.match(cssSource, /\.group-detail-topbar\{[^}]*grid-template-columns:minmax\(190px,1fr\) minmax\(280px,1\.4fr\) minmax\(190px,1fr\)/);
  assert.match(cssSource, /\.group-detail-content\{min-height:100vh;row-gap:23px\}/);
  assert.match(cssSource, /\.group-detail-topbar\{[^}]*min-height:112px[^}]*margin:0 calc\(-1 \* clamp\(18px,4vw,56px\)\)[^}]*padding:19px clamp\(18px,4vw,56px\) 16px/);
  assert.match(cssSource, /\.group-detail-heading p\{margin:5px 0 0/);
  assert.match(cssSource, /\.group-detail-heading\{[^}]*text-align:center/);
  assert.match(cssSource, /\.group-detail-hero\{[^}]*grid-template-columns:minmax\(250px,\.85fr\) minmax\(360px,1\.5fr\)[^}]*padding:18px 24px/);
  assert.match(cssSource, /\.group-socrato-summary\{[^}]*border-left:1px solid var\(--teacher-border\)/);
  assert.match(viewSource, /<table><thead><tr><th scope="col">Élève/);
  assert.match(viewSource, /<th scope="row" data-label="Élève">/);
  assert.match(viewSource, /aria-label="Filtrer selon la priorité"/);
  assert.match(viewSource, /aria-label="Tous les états"/);
  assert.match(viewSource, /<ThemeToggle \/>/);
  assert.match(cssSource, /min-height:44px/);
  assert.match(cssSource, /\.priority-filter\{[^}]*border:1px solid color-mix\(in srgb,var\(--teacher-gold\) 72%,var\(--teacher-border\)\)/);
  assert.match(cssSource, /\.priority-filter button\[aria-pressed="true"\]\{[^}]*background:color-mix\(in srgb,var\(--teacher-plum\) 22%,var\(--teacher-card\)\)[^}]*box-shadow:none/);
  assert.match(cssSource, /\.activity-state,\.student-priority\{[^}]*border:1px solid currentColor/);
  assert.match(cssSource, /\[data-theme="dark"\] \.teacher-group-detail-page \.activity-state--completed/);
  assert.match(cssSource, /\.teacher-group-detail-page \.teacher-brand\{contain:none;padding-top:0\}/);
  assert.match(cssSource, /\.teacher-group-detail-page \.teacher-brand-lockup\{height:auto;min-height:0;gap:3px;padding-top:0\}/);
  assert.match(cssSource, /\.teacher-group-detail-page \.teacher-brand-copy\{gap:3px\}/);
  assert.match(cssSource, /\.teacher-group-detail-page \.teacher-brand-symbol\{width:38px;height:38px;min-height:38px;max-height:38px;aspect-ratio:1;flex:0 0 38px\}/);
  assert.match(cssSource, /\.teacher-group-detail-page \.teacher-brand-symbol img,\.teacher-group-detail-page \.teacher-brand-symbol svg\{width:38px;height:38px\}/);
  assert.match(cssSource, /\.teacher-group-detail-page \.teacher-brand strong\{font-size:19px\}/);
  assert.match(cssSource, /\.teacher-group-detail-page \.teacher-brand small\{font-size:12px\}/);
  assert.match(cssSource, /\.teacher-group-detail-page \.teacher-sidebar\{row-gap:28px\}/);
  assert.match(cssSource, /button:focus-visible.*a:focus-visible.*select:focus-visible/);
  assert.match(cssSource, /@media \(prefers-reduced-motion:reduce\)/);
  assert.match(cssSource, /@media\(max-width:1100px\)[\s\S]*\.group-students-card table,\.group-students-card tbody\{display:block\}/);
  assert.match(cssSource, /@media\(max-width:620px\)[\s\S]*\.group-students-card tr\{grid-template-columns:1fr\}/);
  assert.doesNotMatch(cssSource, /overflow-x:scroll/);
});

test("le fournisseur est déterministe, fictif et sans appel IA ou réseau", async () => {
  const first = await localViewModel();
  const second = await localViewModel();
  assert.deepEqual(first, second);
  assert.doesNotMatch(providerSource, /fetch\(|axios|openai|anthropic|localStorage|sessionStorage|conversation|transcript|studentResponse/i);
  assert.doesNotMatch(JSON.stringify(first), /Mme |Monsieur |Madame |@|https?:\/\//i);
});
