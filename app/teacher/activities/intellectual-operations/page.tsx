import { notFound } from "next/navigation";
import { HistoryWorkspace } from "@/app/teacher/history-workspace";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { INTELLECTUAL_OPERATIONS } from "@/lib/pedagogical-reference/intellectual-operations";
import { listStoredTeacherGroups, getStoredTeacherStudentDetail } from "@/lib/server/teacher-groups";
import { getStoredTeacherActivityForEditing } from "@/lib/server/teacher-activities";
import { LocalActivityCreatorProvider } from "@/lib/teacher-activity-creator/local-provider";
import { guidanceOptions, isGuidance } from "@/lib/teacher-activity-creator/guidance";
import { GuidancePicker } from "./picker";
import "./intellectual-operations.css";

export const dynamic = "force-dynamic";

type Params = { operation?: string; student?: string; group?: string; edit?: string; copy?: string; question?: string };
export default async function IntellectualOperationsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const teacher = await requireTeacherActor();
  const { student, group, edit, copy, question, operation } = await searchParams;
  const source = edit ?? copy;
  if (source && (!isGuidance(source) || (edit && (student || edit.startsWith("activity-personal-"))))) notFound();
  if ((student || group) && (!student || !group || ![student,group].every(id => /^[a-z0-9-]{1,100}$/.test(id)))) notFound();
  const [groups, targetStudent, existing, catalog] = await Promise.all([
    listStoredTeacherGroups(teacher.id),
    student && group ? getStoredTeacherStudentDetail(teacher, group, student) : null,
    source ? getStoredTeacherActivityForEditing(teacher.id, source) : null,
    new LocalActivityCreatorProvider().getCatalog(),
  ]);
  if ((student && !targetStudent) || (source && !existing)) notFound();
  return <HistoryWorkspace section="guidance" teacher={teacher} groups={groups}>
    <GuidancePicker key={JSON.stringify([student, group, source, question, operation])} initialOperation={targetStudent && !source ? operation : undefined}
      operations={INTELLECTUAL_OPERATIONS.map(({id,officialLabel}) => ({id, label:officialLabel}))}
      questions={guidanceOptions(catalog)} initialQuestion={existing?.question_ids[0] ?? question}
      editId={edit} initialGroups={edit ? existing?.targeted_group_ids : undefined}
      groups={groups.map(({id,name,studentCount}) => ({id,name,studentCount}))}
      target={targetStudent ? {studentId:targetStudent.id, displayLabel:targetStudent.displayLabel, groupId:targetStudent.groupId} : null}/>
  </HistoryWorkspace>;
}
