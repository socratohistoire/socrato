import type { ReactNode } from "react";
import type { TeacherActor } from "@/lib/authentication/teacher-session";
import type { StoredTeacherGroupSummary } from "@/lib/server/teacher-groups";
import { HistorySidebar } from "./history-sidebar";

export function HistoryWorkspace({ teacher, groups, section, children }: {
  teacher: TeacherActor;
  groups: readonly StoredTeacherGroupSummary[];
  section: "guidance" | "create" | "anecdotes" | "groups";
  children: ReactNode;
}) {
  return <div className="teacher-workspace">
    <HistorySidebar section={section} name={teacher.displayName} detail={teacher.email} admin={teacher.role === "admin"}
      groups={groups.map(({ id, name, studentCount }) => ({
        id, name, studentCount, detailsHref: `/teacher/groups/${encodeURIComponent(id)}`,
      }))} />
    {children}
  </div>;
}
