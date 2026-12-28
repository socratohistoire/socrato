import type { TeacherGroupActivityState, TeacherGroupDetailRecord, TeacherGroupDetailViewModel, TeacherGroupPriorityFilter, TeacherGroupStateFilter, TeacherGroupStudent } from "./types.ts";
import { compareStudentsByFamilyName } from "../student-display-order.ts";

export const TEACHER_GROUP_STATE_LABELS: Record<TeacherGroupActivityState, string> = {
  completed: "Terminée",
  in_progress: "En cours",
  not_started: "Non commencée",
};

export function studentProgressPercentage(completed: boolean, current: number | null, total: number | null) {
  if (completed) return 100;
  return total && total > 0 ? Math.max(0, Math.min(99, Math.round(((current ?? 0) / total) * 100))) : 0;
}

function normalizedName(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
}

export function filterTeacherGroupStudents(students: readonly TeacherGroupStudent[], priority: TeacherGroupPriorityFilter, state: TeacherGroupStateFilter, search = "") {
  const query = normalizedName(search);
  return students.filter((student) => {
    if (query && !normalizedName(student.displayLabel).includes(query)) return false;
    if (priority !== "all" && student.priority !== priority) return false;
    if (state === "in_progress" && student.ongoingActivities) return student.ongoingActivities.length > 0;
    if (state === "idle") return !student.ongoingActivities?.length;
    if (state === "group_in_progress") return student.activityState === "in_progress";
    return state === "all" || student.activityState === state;
  }).sort(compareStudentsByFamilyName);
}

export function createTeacherGroupDetailViewModel(record: TeacherGroupDetailRecord): TeacherGroupDetailViewModel {
  const participationPercentage = record.targetedStudentCount === 0
    ? 0
    : Math.min(100, Math.max(0, Math.round((record.completedStudentCount / record.targetedStudentCount) * 100)));
  return {
    ...record,
    participationPercentage,
    socratoSummaryText: `${record.socratoSummary.mastery} ${record.socratoSummary.mainChallenge}`,
    returnHref: record.activityId === "no-activity" ? "/teacher?welcome=1" : `/teacher?activity=${encodeURIComponent(record.activityId)}`,
  };
}
