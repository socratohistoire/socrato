import { compareStudentsByFamilyName } from "../student-display-order.ts";
import type { PupilProgress, TeacherActivitySummary } from "./types.ts";

export function counts(item: { targetedStudentCount: number; completedStudentCount: number; startedStudentCount?: number }) {
  const total = item.targetedStudentCount;
  const done = Math.min(total, item.completedStudentCount);
  const ongoing = Math.max(0, Math.min(total, item.startedStudentCount ?? done) - done);
  return { total, done, ongoing, waiting: total - done - ongoing, percent: total ? Math.round(done * 100 / total) : 0 };
}

export function phase(activity: TeacherActivitySummary) {
  if (activity.lifecycleStatus === "archived" || activity.lifecycleStatus === "suspended") return activity.lifecycleStatus;
  return activity.targetedStudentCount > 0 && activity.completedStudentCount === activity.targetedStudentCount ? "completed" : "ongoing";
}

export type Track = { pupil: PupilProgress; activity: TeacherActivitySummary };
export type Journey = { id: string; name: string; records: Track[] };

export function journeys(activities: readonly TeacherActivitySummary[], group = "") {
  const students = new Map<string, Journey>();
  for (const activity of activities) {
    for (const pupil of activity.pupils ?? []) {
      if (group && pupil.groupId !== group) continue;
      const person = students.get(pupil.id) ?? { id: pupil.id, name: pupil.name, records: [] };
      const previous = person.records.findIndex(r => r.activity.id === activity.id);
      if (previous < 0) person.records.push({ pupil, activity });
      else if (pupil.state === "completed" || person.records[previous].pupil.state === "not_started") person.records[previous] = { pupil, activity };
      students.set(pupil.id, person);
    }
  }
  return [...students.values()].sort((a,b) => a.name.localeCompare(b.name,"fr-CA",{numeric:true}));
}

export function activityRoster(activity: TeacherActivitySummary, group = "") {
  return journeys([activity], group)
    .map(person => person.records[0].pupil)
    .sort((a, b) => compareStudentsByFamilyName({ displayLabel: a.name }, { displayLabel: b.name }));
}

const displayOrder = { ongoing: 0, suspended: 1, completed: 2, archived: 3 };

export function dashboardActivities(activities: readonly TeacherActivitySummary[], status = "") {
  return activities.filter(a => status ? phase(a) === status : phase(a) !== "archived")
    .sort((a, b) => displayOrder[phase(a)] - displayOrder[phase(b)] || b.publishedAt.localeCompare(a.publishedAt));
}

export function overview(activities: readonly TeacherActivitySummary[]) {
  const live = activities.filter(a => phase(a) === "completed" || phase(a) === "ongoing");
  const students = journeys(live);
  const active = live.filter(a => phase(a) === "ongoing");
  const priority = students.map(person => ({
    ...person, records: person.records.filter(({ pupil }) => pupil.state === "completed" && pupil.priority),
  })).filter(person => person.records.length > 0);
  return {
    assigned: splitAssignments(activities.filter(a => phase(a) !== "archived")),
    active,
    finished: students.filter(s => s.records.every(r => r.pupil.state === "completed")),
    working: students.filter(s => s.records.some(r => r.pupil.state === "in_progress")),
    priority,
    suspended: activities.filter(a => phase(a) === "suspended"),
  };
}

export function mainDifficulty(pupils: readonly PupilProgress[]) {
  const issues = new Map<string, Set<string>>();
  for (const pupil of pupils) {
    if (pupil.state !== "completed") continue;
    for (const result of pupil.results) {
      if (result.status !== "to_work_on") continue;
      const ids = issues.get(result.label) ?? new Set<string>();
      ids.add(pupil.id);
      issues.set(result.label, ids);
    }
  }
  return [...issues].sort((a,b) => b[1].size - a[1].size)[0];
}

export function advice(activity: TeacherActivitySummary) {
  const { done, ongoing, total, waiting } = counts(activity);
  if (!total) return "Cette activité n’a plus de destinataire actif. Vérifiez les groupes sélectionnés.";
  const difficulty = mainDifficulty(activity.pupils ?? []);
  const first = total === 1
    ? done ? "L’élève a terminé l’activité." : ongoing ? "L’élève a commencé l’activité." : "L’élève n’a pas encore commencé l’activité."
    : done ? `${done} élève${done > 1 ? "s" : ""} sur ${total} ${done > 1 ? "ont" : "a"} terminé l’activité.` : ongoing ? `${ongoing} élève${ongoing > 1 ? "s" : ""} sur ${total} ${ongoing > 1 ? "ont" : "a"} commencé l’activité.` : `Les ${total} élèves n’ont pas encore commencé l’activité.`;
  if (difficulty) {
    const [label, ids] = difficulty;
    return first + (ids.size === 1 ? " Je vous propose de revoir avec un élève le point suivant" : ` Je vous propose de revoir avec ${ids.size} élèves le point suivant`) + ` — ${label}.`;
  }
  if (!done && !ongoing) return first + " Vérifiez que chacun a son code d’accès.";
  if (waiting) return first + (waiting === 1 ? " Un élève n’a pas encore commencé." : ` ${waiting} élèves n’ont pas encore commencé.`);
  if (!done) return first + " Je pourrai préciser les points à revoir dès la première remise.";
  return first + (ongoing ? ` Il reste ${ongoing} ${ongoing === 1 ? "travail" : "travaux"} en cours.` : " Consultez les résultats pour préparer la suite.");
}

export function studentLink(pupil: PupilProgress, activity?: TeacherActivitySummary) {
  const base = "/teacher/groups/" + encodeURIComponent(pupil.groupId) + "/students/" + encodeURIComponent(pupil.id);
  return activity ? base + "?activity=" + encodeURIComponent(activity.id) : base;
}

/** A class with one member is still a group assignment. */
export function isIndividual(activity: TeacherActivitySummary) {
  return activity.individual ?? activity.id.startsWith("activity-personal-");
}

export function splitAssignments(activities: readonly TeacherActivitySummary[]) {
  const groups: TeacherActivitySummary[] = [];
  const individual: TeacherActivitySummary[] = [];
  for (const activity of activities) (isIndividual(activity) ? individual : groups).push(activity);
  return { groups, individual };
}

const normalize = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();

export function matchesAssignment(a: TeacherActivitySummary, query: string) {
  const term = normalize(query);
  return !term || normalize(a.customTitle).includes(term)
    || a.groupPortraits.some(g => normalize(g.name).includes(term))
    || (isIndividual(a) && !!a.pupils?.some(p => normalize(p.name).includes(term)));
}

export function activityLink(id: string, demo = false) {
  return (demo ? "/teacher?demo=1&vue=activite&activity=" : "/teacher/activities/") + encodeURIComponent(id);
}

const quebecHour = new Intl.DateTimeFormat("fr-CA", {
  timeZone: "America/Toronto", hour: "2-digit", hourCycle: "h23",
});

export function greetingAt(now: Date) {
  const hour = Number(quebecHour.formatToParts(now).find(part => part.type === "hour")?.value);
  return hour >= 5 && hour < 18 ? "Bonjour" : "Bonsoir";
}

export function overviewMessage(data: ReturnType<typeof overview>) {
  if (!data.assigned.groups.length && !data.assigned.individual.length) {
    return "Vous n’avez aucune activité à suivre pour le moment.";
  }
  const active = data.active.length;
  const working = data.working.length;
  const paused = data.suspended.length;
  const summary = [
    !active ? "Aucune activité n’est ouverte." : active === 1 ? "Une activité est ouverte." : `${active} activités sont ouvertes.`,
  ];
  if (active) {
    summary.push(!working ? "Aucun élève n’a de travail en cours."
      : working === 1 ? "Un élève a un travail en cours." : `${working} élèves ont un travail en cours.`);
  }
  if (paused === 1) {
    summary.push(`L’activité « ${data.suspended[0].customTitle} » est suspendue.`);
  } else if (paused) {
    summary.push(`${paused} activités sont suspendues.`);
  } else if (data.priority.length) {
    const difficulty = mainDifficulty(data.priority.flatMap(s => s.records.map(r => r.pupil)));
    if (difficulty) summary.push(`Je vous propose de revoir « ${difficulty[0]} » avec les élèves concernés.`);
  } else if (!active) {
    return "Toutes vos activités sont terminées. Vous pouvez consulter les résultats dans les fiches d’activité.";
  }
  return summary.join(" ");
}
