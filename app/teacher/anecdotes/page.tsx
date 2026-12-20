import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { Anecdotes } from "./anecdotes";

export const metadata = { title: "Anecdotes historiques | Socrato" };

export default async function TeacherAnecdotesPage() {
  await requireTeacherActor();
  return <Anecdotes />;
}
