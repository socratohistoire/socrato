import { redirect } from "next/navigation";
import { requireTeacherActor, type TeacherActor } from "./teacher-session.ts";

export type { TeacherAccessRole } from "./teacher-policy.ts";

export async function requireAdminActor(): Promise<TeacherActor> {
  const actor = await requireTeacherActor();
  if (actor.role !== "admin") redirect("/teacher");
  return actor;
}
