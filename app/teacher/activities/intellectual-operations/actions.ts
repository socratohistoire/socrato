"use server";

import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { createLocalPublishedActivity } from "@/lib/local-published-activities";
import { saveDemoPublishedActivity, savePersonalizedPublishedActivity } from "@/lib/server/published-activities";
import { getStoredTeacherActivityForEditing } from "@/lib/server/teacher-activities";
import { LocalActivityCreatorProvider } from "@/lib/teacher-activity-creator/local-provider";
import { guidanceOptions, guidancePlan } from "@/lib/teacher-activity-creator/guidance";
import { groupSelection, individualQuestions } from "@/lib/teacher-activity-creator/individual";

export async function assignGuidance(questionId: string, groups: string[], studentId?: string, editId?: string) {
  const teacher = await requireTeacherActor();
  if (editId && (studentId || !/^activity-group-guidance-[a-f0-9-]{36}$/.test(editId))) throw new Error("Modification invalide.");
  const existing = editId ? await getStoredTeacherActivityForEditing(teacher.id, editId) : null;
  if (editId && !existing) throw new Error("Guidage introuvable.");
  const catalog = await new LocalActivityCreatorProvider().getCatalog();
  const question = guidanceOptions(catalog).find(q => q.id === questionId);
  const plan = question && guidancePlan(question.operationId, question.id);
  if (!plan) throw new Error("Question indisponible.");
  const selection = groupSelection(individualQuestions(catalog), [questionId], groups, "Guidage · " + plan.label);
  if (!selection) throw new Error("Sélection invalide.");
  const activity = createLocalPublishedActivity({ ...selection, operationId: plan.operationId });
  if (studentId !== undefined) {
    if (groups.length !== 1 || !/^[a-z0-9-]{1,100}$/.test(studentId)) throw new Error("Élève invalide.");
    activity.id = "activity-personal-guidance-" + crypto.randomUUID();
    await savePersonalizedPublishedActivity(activity, teacher, { groupId: groups[0], studentId });
  } else {
    activity.id = existing?.id ?? "activity-group-guidance-" + crypto.randomUUID();
    if (existing) activity.publishedAt = existing.published_at.toISOString();
    await saveDemoPublishedActivity(activity, teacher);
  }
  return activity.id;
}
