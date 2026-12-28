import { notFound } from "next/navigation";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { listStoredTeacherGroups } from "@/lib/server/teacher-groups";
import { listStoredTeacherActivities } from "@/lib/server/teacher-activities";
import { createStoredTeacherDashboardData, createTeacherDashboardViewModel, isLocalTeacherDashboardEnabled } from "@/lib/teacher-dashboard";
import { TeacherDashboardView } from "../../teacher-dashboard-view";
import "../../teacher-dashboard.css";
import "../../history-overview.css";

export const dynamic = "force-dynamic";

export default async function ActivityDetailPage({ params }: { params: Promise<{ activityId: string }> }) {
  if (!isLocalTeacherDashboardEnabled()) notFound();
  const teacher = await requireTeacherActor();
  const { activityId } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(activityId) || activityId.length > 160) notFound();
  const [groups, activities] = await Promise.all([
    listStoredTeacherGroups(teacher.id),
    listStoredTeacherActivities(teacher.id, activityId),
  ]);
  if (activities.length !== 1 || activities[0].id !== activityId) notFound();
  return <TeacherDashboardView detailView requestedId={activityId} authenticatedTeacher={teacher}
    storedTeacherGroups={groups} storedTeacherActivities={activities}
    data={createTeacherDashboardViewModel(createStoredTeacherDashboardData(teacher, groups))}/>;
}
