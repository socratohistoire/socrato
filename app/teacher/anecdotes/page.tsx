import { listStoredTeacherGroups } from "@/lib/server/teacher-groups";
import { HistoryWorkspace } from "@/app/teacher/history-workspace";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { Anecdotes } from "./anecdotes";

export const metadata = { title: "Anecdotes historiques | Socrato" };

export default async function TeacherAnecdotesPage() {
  const teacher = await requireTeacherActor();
  return <HistoryWorkspace section="anecdotes" teacher={teacher} groups={await listStoredTeacherGroups(teacher.id)}>
    <Anecdotes />
  </HistoryWorkspace>;
}
