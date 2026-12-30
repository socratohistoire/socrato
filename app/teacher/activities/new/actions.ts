"use server";

import { chooseSectionCOnce, teacherSectionCChoice } from "@/lib/server/section-c-method";
import type { SectionCMethod } from "@/lib/student-learning-session/section-c-writing-plan";
import { sectionCSchemas } from "@/lib/student-learning-session/section-c-writing-plan";
import { getSocratoDatabase } from "@/lib/server/database";
import { compareStudentsByFamilyName } from "@/lib/student-display-order";
import { LocalActivityCreatorProvider } from "@/lib/teacher-activity-creator";
import { getStoredTeacherActivityForEditing } from "@/lib/server/teacher-activities";
import { groupSelection, individualQuestions, individualSelection } from "@/lib/teacher-activity-creator/individual";
import { createLocalPublishedActivity, type LocalPublishedActivity } from "@/lib/local-published-activities";
import { saveDemoPublishedActivity, savePersonalizedPublishedActivity } from "@/lib/server/published-activities";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";

export async function publishActivityToSupabase(activity: LocalPublishedActivity, target?: { groupId: string; studentId: string }) {
  const teacher = await requireTeacherActor();
  return target ? savePersonalizedPublishedActivity(activity, teacher, target) : saveDemoPublishedActivity(activity, teacher);
}

export async function listAssignmentStudents(groupId: string) {
  const teacher = await requireTeacherActor();
  if (typeof groupId !== "string" || !/^[a-z0-9-]{1,100}$/.test(groupId)) throw new Error("Groupe invalide.");
  const sql = getSocratoDatabase();
  const rows = await sql<{ studentId: string; displayLabel: string }[]>`
    select s.id as "studentId", s.display_alias as "displayLabel"
    from socrato.groups g
    join socrato.group_memberships gm on gm.group_id = g.id and gm.active = true
    join socrato.students s on s.id = gm.student_id and s.archived_at is null
    where g.id = ${groupId} and g.teacher_id = ${teacher.id} and g.archived_at is null
  `;
  return rows.sort(compareStudentsByFamilyName);
}

async function copiedQuestions(teacherId: string, sourceId?: string) {
  if (!sourceId) return undefined;
  if (!/^activity-[a-z0-9-]+$/.test(sourceId)) throw new Error("Activité invalide.");
  const source = await getStoredTeacherActivityForEditing(teacherId, sourceId);
  if (!source) throw new Error("Activité introuvable.");
  return source.question_ids;
}

export async function chooseSectionCMethod(method: SectionCMethod) {
  const teacher = await requireTeacherActor();
  return chooseSectionCOnce(teacher.id, method);
}

async function assignedMethod(teacherId: string, ids: string[]) {
  if (!ids.some(id => Object.hasOwn(sectionCSchemas, id))) return undefined;
  const method = await teacherSectionCChoice(teacherId);
  if (!method) throw new Error("Choisissez d’abord le plan de la section C.");
  return method;
}

export async function assignIndividualActivity(target: { studentId: string; groupId: string }, ids: string[], title = "", sourceId?: string) {
  const teacher = await requireTeacherActor();
  if (![target?.studentId, target?.groupId].every(id => typeof id === "string" && /^[a-z0-9-]{1,100}$/.test(id))) {
    throw new Error("Destinataire invalide.");
  }
  const catalog = await new LocalActivityCreatorProvider().getCatalog(await copiedQuestions(teacher.id, sourceId));
  const selection = individualSelection(individualQuestions(catalog), ids);
  if (!selection || typeof title !== "string" || title.trim().length > 150) throw new Error("Sélection invalide.");
  const activity = createLocalPublishedActivity({ ...selection, title: title.trim() || selection.title, targetedGroupIds: [target.groupId] });
  await savePersonalizedPublishedActivity({ ...activity, id: "activity-personal-" + crypto.randomUUID() }, teacher, target, await assignedMethod(teacher.id, ids));
}

export async function assignGroupActivity(groupIds: string[], ids: string[], title: string, editId?: string, sourceId?: string) {
  const teacher = await requireTeacherActor();
  if (editId && !/^activity-group-[a-f0-9-]{36}$/.test(editId)) throw new Error("Activité invalide.");
  const existing = editId ? await getStoredTeacherActivityForEditing(teacher.id, editId) : null;
  if (editId && !existing) throw new Error("Activité introuvable.");
  const catalog = await new LocalActivityCreatorProvider().getCatalog(existing?.question_ids ?? await copiedQuestions(teacher.id, sourceId));
  const selection = groupSelection(individualQuestions(catalog), ids, groupIds, title);
  if (!selection) throw new Error("Sélection invalide.");
  const activity = createLocalPublishedActivity(selection);
  const saved = await saveDemoPublishedActivity({
    ...activity, id: existing?.id ?? "activity-group-" + crypto.randomUUID(),
    publishedAt: existing?.published_at.toISOString() ?? activity.publishedAt,
  }, teacher, existing?.question_ids.some(id => Object.hasOwn(sectionCSchemas, id)) ? undefined : await assignedMethod(teacher.id, ids));
  return saved.id;
}
