"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdminActor } from "@/lib/authentication/teacher-access";
import { configuredRole, getTeacherAccessRole } from "@/lib/authentication/teacher-policy";
import { sendTeacherInvitation } from "@/lib/authentication/teacher-invitation";
import { getSocratoDatabase } from "@/lib/server/database";

function finish(status: string): never {
  revalidatePath("/admin/teachers");
  redirect("/admin/teachers?status=" + status);
}

async function target(formData: FormData) {
  const actor = await requireAdminActor();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) finish("invalid");
  if (email === actor.email?.toLowerCase()) finish("self");
  return { email, sql: getSocratoDatabase() };
}

export async function saveTeacherAccess(formData: FormData) {
  const { email, sql } = await target(formData);
  const role = String(formData.get("role") ?? "teacher");
  if (role !== "teacher" && role !== "admin") finish("invalid");
  const [grant] = await sql<{active:boolean;role:string}[]>`select active, role from socrato.teacher_access_grants where email = ${email}`;
  const existing = grant ? grant.active && grant.role : configuredRole(email);
  if (existing === role) finish("existing");
  // Reissuing access requires a new login, even on a previously trusted device.
  await sql`insert into socrato.teacher_access_grants (email, role, active, valid_after)
    values (${email}, ${role}, true, now()) on conflict (email) do update
    set role = excluded.role, active = true, valid_after = now(), updated_at = now()`;
  finish(await sendTeacherInvitation(email));
}

export async function resendTeacherInvitation(formData: FormData) {
  const { email } = await target(formData);
  if (!await getTeacherAccessRole(email)) finish("inactive");
  finish(await sendTeacherInvitation(email));
}

export async function revokeTeacherAccess(formData: FormData) {
  const { email, sql } = await target(formData);
  await sql`insert into socrato.teacher_access_grants (email, role, active, valid_after)
    values (${email}, ${configuredRole(email) ?? "teacher"}, false, now()) on conflict (email) do update
    set active = false, valid_after = now(), updated_at = now()`;
  finish("revoked");
}
