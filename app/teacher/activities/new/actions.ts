"use server";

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

export async function assignIndividualActivity(target: { studentId: string; groupId: string }, ids: string[]) {
  const teacher = await requireTeacherActor();
  if (![target?.studentId, target?.groupId].every(id => typeof id === "string" && /^[a-z0-9-]{1,100}$/.test(id))) {
    throw new Error("Destinataire invalide.");
  }
  const catalog = await new LocalActivityCreatorProvider().getCatalog();
  const selection = individualSelection(individualQuestions(catalog), ids);
  if (!selection) throw new Error("Sélection invalide.");
  const activity = createLocalPublishedActivity({ ...selection, targetedGroupIds: [target.groupId] });
  await savePersonalizedPublishedActivity({ ...activity, id: "activity-personal-" + crypto.randomUUID() }, teacher, target);
}

export async function assignGroupActivity(groupIds: string[], ids: string[], title: string, editId?: string) {
  const teacher = await requireTeacherActor();
  if (editId && !/^activity-group-[a-f0-9-]{36}$/.test(editId)) throw new Error("Activité invalide.");
  const existing = editId ? await getStoredTeacherActivityForEditing(teacher.id, editId) : null;
  if (editId && !existing) throw new Error("Activité introuvable.");
  const catalog = await new LocalActivityCreatorProvider().getCatalog(existing?.question_ids);
  const selection = groupSelection(individualQuestions(catalog), ids, groupIds, title);
  if (!selection) throw new Error("Sélection invalide.");
  const activity = createLocalPublishedActivity(selection);
  const saved = await saveDemoPublishedActivity({
    ...activity, id: existing?.id ?? "activity-group-" + crypto.randomUUID(),
    publishedAt: existing?.published_at.toISOString() ?? activity.publishedAt,
  }, teacher);
  return saved.id;
}
