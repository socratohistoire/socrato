import { dashboardRevisions } from "@/lib/server/history-revisions";
import { notices } from "@/lib/francais/store";
import "../../francais/notices.css";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  getStudentAccessRuntime,
  STUDENT_SESSION_COOKIE,
  isLocalStudentDemoEnabled,
} from "@/lib/student-access/local-runtime";
import { resolveStudentSpace, studentSubjects } from "@/lib/student-dashboard/subjects";
import { authorizedStudentId } from "@/lib/student-dashboard/access";
import { LocalDemoStudentDashboardProvider } from "@/lib/student-dashboard/demo-provider";
import { DatabaseStudentDashboardProvider } from "@/lib/student-dashboard/database-provider";
import { StudentDashboardView, WritingDashboard, SubjectChoice } from "./dashboard-view";
import "./dashboard.css";

export default async function StudentDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ activity?: string; matiere?: string }>;
}) {
  const cookieStore = await cookies();
  const { activity, matiere } = await searchParams;
  const token = cookieStore.get(STUDENT_SESSION_COOKIE)?.value;
  const student = await authorizedStudentId(token, getStudentAccessRuntime().sessions).catch(() => null);
  if (!student) redirect("/eleve");

  if (!process.env.DATABASE_URL || isLocalStudentDemoEnabled()) {
    const data = await new LocalDemoStudentDashboardProvider().getForAnonymousStudent(student, activity);
    return <StudentDashboardView data={data} />;
  }

  const [history, writing, subjects] = await Promise.all([
    new DatabaseStudentDashboardProvider().getForAnonymousStudent(student, activity),
    notices(student),
    studentSubjects(student),
  ]);
  const requested = activity && history.activities.some(a => a.id === activity) ? "histoire" : matiere;
  const { subject, both } = resolveStudentSpace(subjects, history.activities.length, writing.length, requested);
  if (subject === "choix") return <SubjectChoice />;
  if (subject === "francais") return <WritingDashboard writing={writing} both={both} />;
  const suggestions = await dashboardRevisions(student,history.activities);
  for (const item of history.activities) {
    item.revisionTitles = (suggestions.get(item.id) ?? []).map(r=>r.title);
  }
  return <StudentDashboardView data={history} both={both} />;
}
