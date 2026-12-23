"use server";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import {
  getStoredTeacherGroupIdentity,
  listStoredGroupStudentAliases,
} from "@/lib/server/teacher-groups";
import { addStudentToGroup } from "../teacher/groups/access-code-actions";
import { teacherData } from "@/lib/francais/store";
export async function listCodes(groupId: string) {
  const actor = await requireTeacherActor();
  if (!(await getStoredTeacherGroupIdentity(actor.id, groupId)))
    throw new Error("Groupe introuvable");
  return listStoredGroupStudentAliases(actor.id, groupId);
}
export async function addPupil(
  groupId: string,
  first: string,
  initial: string,
) {
  const result = await addStudentToGroup(groupId, first, initial);
  if (!result.ok) return result;
  const teacher = await requireTeacherActor();
  const { groups } = await teacherData(teacher.id);
  return { ...result, groups };
}
