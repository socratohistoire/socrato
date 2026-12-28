import assert from "node:assert/strict";
import test from "node:test";
import { activityRoster, dashboardActivities, greetingAt, activityLink, overviewMessage, studentLink, counts, isIndividual, matchesAssignment, overview, phase, splitAssignments } from "../lib/teacher-dashboard/overview.ts";
import type { TeacherActivitySummary } from "../lib/teacher-dashboard/types.ts";

const sample: TeacherActivitySummary = {
  id: "group", activityType: "revision", customTitle: "La Confédération", publishedAt: "2026-12-20",
  lifecycleStatus: "published", summaryVersion: "1", targetedGroupIds: ["07"], highPriorityStudents: [],
  targetedStudentCount: 1, startedStudentCount: 1, completedStudentCount: 0, resultAvailability: "partial",
  groupPortraits: [{ id:"07", name:"Groupe 07", activityId:"group", targetedStudentCount:1, completedStudentCount:0, observation:"", suggestion:"" }],
  pupils: [{id:"1", name:"Zoé Test", groupId:"07", group:"Groupe 07", priority:false, state:"in_progress",
    hints:null, assisted:0, independent:0, results:[]}]
};
const personal = {...sample, id:"activity-local-123", individual:true};
test("classe chaque activité selon le destinataire prévu, même avec un groupe d’un élève", () => {
  const legacy = {...sample, id:"activity-personal-2"};
  const archived = {...personal, id:"old", lifecycleStatus:"archived" as const};
  const lists = splitAssignments([personal,sample,legacy,archived]);
  assert.deepEqual(lists.groups,[sample]);
  assert.deepEqual(lists.individual,[personal,legacy,archived]);
  assert.equal(isIndividual({...legacy, individual:false}),false);
  assert.deepEqual(splitAssignments([]),{groups:[],individual:[]});
});
test("recherche sans accents par élève uniquement dans les assignations individuelles", () => {
  assert.ok(matchesAssignment(personal," zoe "));
  assert.ok(!matchesAssignment(sample,"Zoé"));
  assert.ok(matchesAssignment(sample,"confederation"));
  assert.ok(matchesAssignment(sample,"groupe 07"));
  assert.ok(!matchesAssignment({...personal,pupils:[]},"Zoé"));
});
test("le bilan compte chaque élève une fois et écarte les assignations suspendues ou archivées", () => {
  const totals = overview([sample,personal,{...sample,id:"old",lifecycleStatus:"suspended"},{...personal,id:"old2",lifecycleStatus:"archived"}]);
  assert.equal(totals.active.length,2);
  assert.equal(totals.working.length,1);
  assert.equal(totals.finished.length,0);
  assert.equal(phase({...sample,completedStudentCount:1}),"completed");
  assert.deepEqual(counts({...sample,targetedStudentCount:20,startedStudentCount:12,completedStudentCount:8}),
    {total:20,done:8,ongoing:4,waiting:8,percent:40});
});
test("le bilan ne compte un élève actif qu’une fois, même avec deux types d’envoi", () => {
  const summary = overviewMessage(overview([sample, personal]));
  assert.equal(summary, "2 activités sont ouvertes. Un élève a un travail en cours.");
  assert.equal(overviewMessage(overview([])), "Vous n’avez aucune activité à suivre pour le moment.");
});
test("les fiches conservent le contexte de l’activité, y compris après archivage", () => {
  const pupil = sample.pupils![0];
  assert.equal(activityLink(personal.id), "/teacher/activities/activity-local-123");
  assert.equal(studentLink(pupil, {...personal,lifecycleStatus:"archived"}), "/teacher/groups/07/students/1?activity=activity-local-123");
  assert.equal(studentLink(pupil), "/teacher/groups/07/students/1");
});

test("le message suit les heures du Québec, y compris quand l’heure change", () => {
  assert.equal(greetingAt(new Date("2026-12-24T22:59:00Z")), "Bonjour");
  assert.equal(greetingAt(new Date("2026-12-24T23:00:00Z")), "Bonsoir");
  assert.equal(greetingAt(new Date("2026-07-24T22:00:00Z")), "Bonsoir");
  assert.equal(greetingAt(new Date("2026-07-24T08:59:00Z")), "Bonsoir");
  assert.equal(greetingAt(new Date("2026-07-24T09:00:00Z")), "Bonjour");
});

test("le message distingue les envois encore ouverts et ignore les archives", () => {
  const data = overview([sample,{...personal,lifecycleStatus:"suspended"},{...personal,id:"old",lifecycleStatus:"archived"}]);
  assert.equal(overviewMessage(data), "Une activité est ouverte. Un élève a un travail en cours. L’activité « La Confédération » est suspendue.");
});

test("À surveiller compte les élèves distincts et conserve uniquement les activités concernées", () => {
  const pupil = sample.pupils![0];
  const waiting: TeacherActivitySummary = {
    ...sample, id:"new", startedStudentCount:0, pupils:[{...pupil, state:"not_started"}],
  };
  const completed: TeacherActivitySummary = {
    ...sample, id:"done", completedStudentCount:1, pupils:[{...pupil, state:"completed", priority:true}],
  };
  const data = overview([
    sample, waiting, {...waiting, id:"personal", individual:true}, completed, {...completed, id:"also-done"},
    {...waiting, id:"pause", lifecycleStatus:"suspended"}, {...completed, id:"old", lifecycleStatus:"archived"},
    {...completed, id:"ok", pupils:[{...pupil, state:"completed", priority:false}]},
  ]);
  assert.equal("waiting" in data, false);
  assert.deepEqual(data.priority.map(s => s.records.map(r => r.activity.id)), [["done","also-done"]]);
  assert.deepEqual(data.suspended.map(a => a.id), ["pause"]);
});
test("À surveiller ignore les archives, les résultats partiels et les destinataires absents", () => {
  const data = overview([
    {...sample, pupils:[{...sample.pupils![0], priority:true}]},
    {...sample, id:"empty", pupils:[], targetedStudentCount:0},
    {...sample, id:"old", lifecycleStatus:"archived", pupils:[{...sample.pupils![0], state:"not_started"}]},
  ]);
  assert.deepEqual([data.priority, data.suspended], [[],[]]);
});

test("les travaux non commencés restent visibles dans la progression sans alerte de relance", () => {
  const activity: TeacherActivitySummary = { ...sample, startedStudentCount:0, pupils:[{...sample.pupils![0], state:"not_started"}] };
  const data = overview([activity]);
  assert.equal(counts(activity).waiting, 1);
  assert.deepEqual(data.active, [activity]);
  assert.equal("waiting" in data, false);
  assert.deepEqual(data.priority, []);
});

test("les activités ouvertes passent en tête, les archives sont disponibles sur demande", () => {
  const paused = {...sample, id:"pause", lifecycleStatus:"suspended" as const};
  const done = {...sample, id:"done", completedStudentCount:1};
  const archived = {...personal, id:"old", lifecycleStatus:"archived" as const};
  const older = {...sample, id:"older", publishedAt:"2026-10-15"};
  const activities = [done, archived, paused, older, sample];
  assert.deepEqual(dashboardActivities(activities).map(a => a.id), ["group","older","pause","done"]);
  assert.deepEqual(dashboardActivities(activities,"archived"), [archived]);
  assert.deepEqual(dashboardActivities(activities,"suspended"), [paused]);
  assert.deepEqual(dashboardActivities(activities,"ongoing"), [sample, older]);
  assert.equal(activities[0].id, "done");
});

test("la fiche d’activité suit le tri des groupes par nom de famille, puis par prénom", () => {
  const pupils = ["Albert Tremblay", "Zoé Bérubé", "Anne Bérubé", "Émile Allard"].map((name, i) =>
    ({...sample.pupils![0], name, id:String(i), groupId: i === 2 ? "08" : "07"}));
  const activity = {...sample, pupils:[...pupils, pupils[0]]};
  assert.deepEqual(activityRoster(activity).map(p => p.id), ["3", "2", "1", "0"]);
  assert.deepEqual(activityRoster(activity, "07").map(p => p.id), ["3", "1", "0"]);
});
