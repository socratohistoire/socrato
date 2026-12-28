import { greetingAt } from "@/lib/teacher-dashboard/overview";
import { formatTeacherGreeting } from "@/lib/teacher-dashboard/socrato-summary";
import { notFound } from "next/navigation";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { createTeacherGroupDetailViewModel } from "@/lib/teacher-group-detail";
import { getStoredTeacherGroupDetail } from "@/lib/server/teacher-groups";
import { TeacherGroupDetailView } from "../../activities/[activityId]/groups/[groupId]/teacher-group-detail-view";
import "../../teacher-dashboard.css";
import "../../activities/[activityId]/groups/[groupId]/teacher-group-detail.css";

export const dynamic = "force-dynamic";

export default async function StoredTeacherGroupPage({ params, searchParams }: {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<{ activity?: string | string[] }>;
}) {
  const { groupId } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(groupId) || groupId.length > 80) notFound();
  const teacher = await requireTeacherActor();
  const { activity } = await searchParams;
  if (activity !== undefined && (typeof activity !== "string" || activity.length > 160)) notFound();
  const record = await getStoredTeacherGroupDetail(teacher, groupId, activity);
  if (!record) notFound();
  const greeting = formatTeacherGreeting(teacher.displayName.trim().split(/\s+/)[0], greetingAt(new Date()));
  return <TeacherGroupDetailView key={groupId} greeting={greeting} admin={teacher.role === "admin"} data={createTeacherGroupDetailViewModel(record)} />;
}
