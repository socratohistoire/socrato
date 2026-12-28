import { HistoryWorkspace } from "@/app/teacher/history-workspace";
import { notFound } from "next/navigation";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { listStoredTeacherGroups, getStoredTeacherGroupIdentity, listStoredGroupStudentAliases } from "@/lib/server/teacher-groups";
import { GroupAccessCodesView } from "./group-access-codes-view";

export const dynamic = "force-dynamic";

export default async function GroupAccessCodesPage({ params, searchParams }: {
  params: Promise<{ groupId: string }>;
  searchParams: Promise<{ add?: string }>;
}) {
  const { groupId } = await params;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(groupId) || groupId.length > 80) notFound();
  const teacher = await requireTeacherActor();
  const [group, students] = await Promise.all([getStoredTeacherGroupIdentity(teacher.id, groupId), listStoredGroupStudentAliases(teacher.id, groupId)]);
  if (!group) notFound();
  return <HistoryWorkspace section="groups" teacher={teacher} groups={await listStoredTeacherGroups(teacher.id)}>
    <GroupAccessCodesView startAdding={(await searchParams).add === "1"} groupId={groupId} groupName={group.name} students={students} />
  </HistoryWorkspace>;
}
