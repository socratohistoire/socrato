import { notFound, redirect } from "next/navigation";
import { LOCAL_DEMO_TEACHER_ID, LocalDemoTeacherDashboardProvider, createStoredTeacherDashboardData, createTeacherDashboardViewModel, isLocalTeacherDashboardEnabled } from "@/lib/teacher-dashboard";
import { TeacherDashboardView } from "./teacher-dashboard-view";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { listStoredTeacherGroups } from "@/lib/server/teacher-groups";
import { listStoredTeacherActivities } from "@/lib/server/teacher-activities";
import "./teacher-dashboard.css";
import "./history-overview.css";

export const dynamic = "force-dynamic";

export default async function TeacherDashboardPage({ searchParams }: { searchParams: Promise<{ vue?:string; matiere?:string; activity?: string | string[]; welcome?: string | string[]; demo?: string | string[] }> }) {
  if (!isLocalTeacherDashboardEnabled()) notFound();
  const authenticatedTeacher = await requireTeacherActor();
  const params = await searchParams;
  if(authenticatedTeacher.onboardingCompletedAt && !params.matiere && !params.activity && !params.demo && authenticatedTeacher.subjects?.length===1 && authenticatedTeacher.subjects[0]==="francais") redirect("/francais");
  const [storedTeacherGroups, storedTeacherActivities] = await Promise.all([
    listStoredTeacherGroups(authenticatedTeacher.id),
    listStoredTeacherActivities(authenticatedTeacher.id),
  ]);
  const resolvedSearchParams = await searchParams;
  const explicitDemoMode = resolvedSearchParams.demo === "1";
  const data = explicitDemoMode
    ? await new LocalDemoTeacherDashboardProvider().getDashboard(LOCAL_DEMO_TEACHER_ID)
    : createStoredTeacherDashboardData(authenticatedTeacher, storedTeacherGroups);
  const requestedActivity = resolvedSearchParams.activity;
  const showConfigurationWelcome = resolvedSearchParams.welcome === "1";
  const selectedActivityId = typeof requestedActivity === "string" ? requestedActivity : requestedActivity?.[0];
  const initialTime = new Date().getTime();
  return <TeacherDashboardView key={JSON.stringify([params.vue, selectedActivityId, showConfigurationWelcome])}
    initialTime={initialTime} requestedId={selectedActivityId} detailView={explicitDemoMode && params.vue === "activite"} progressView={params.vue === "progression"} authenticatedTeacher={authenticatedTeacher} storedTeacherGroups={explicitDemoMode ? [] : storedTeacherGroups} storedTeacherActivities={explicitDemoMode ? [] : storedTeacherActivities} showConfigurationWelcome={showConfigurationWelcome} data={createTeacherDashboardViewModel({ ...data, selectedActivityId: selectedActivityId ?? data.selectedActivityId })} />;
}
