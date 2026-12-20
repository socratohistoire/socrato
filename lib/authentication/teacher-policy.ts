import type { SupabaseClient } from "@supabase/supabase-js";
import { getSocratoDatabase } from "../server/database.ts";

export type TeacherAccessRole = "teacher" | "admin";
type Grant = { role: TeacherAccessRole; active: boolean };
type SessionRow = {
  role: TeacherAccessRole | null; active: boolean | null;
  prior_session: boolean; idle: boolean;
};

function emailSet(value: string | undefined) {
  return new Set((value ?? "").split(",").map((email) => email.trim().toLowerCase()).filter(Boolean));
}

export function configuredTeacherEmails() { return emailSet(process.env.SOCRATO_TEACHER_EMAIL_ALLOWLIST); }
export function configuredAdminEmails() {
  const explicit = emailSet(process.env.SOCRATO_ADMIN_EMAIL_ALLOWLIST);
  const teachers = configuredTeacherEmails();
  return explicit.size || teachers.size !== 1 ? explicit : teachers;
}

export function configuredRole(email: string): TeacherAccessRole | null {
  if (configuredAdminEmails().has(email)) return "admin";
  return configuredTeacherEmails().has(email) ? "teacher" : null;
}

// An explicit withdrawal always overrides the original bootstrap list.
export function resolveRole(grant: Grant | undefined, fallback: TeacherAccessRole | null) {
  return grant ? (grant.active ? grant.role : null) : fallback;
}

export async function getTeacherAccessRole(email: string) {
  const normalized = email.trim().toLowerCase();
  const sql = getSocratoDatabase();
  const [grant] = await sql<Grant[]>`select role, active from socrato.teacher_access_grants where email = ${normalized}`;
  return resolveRole(grant, configuredRole(normalized));
}

export function sessionDecision(row: SessionRow | undefined, fallback: TeacherAccessRole | null) {
  if (!row) return { error: "login-required" } as const;
  const role = resolveRole(row.role ? { role: row.role, active: !!row.active } : undefined, fallback);
  if (!role || row.prior_session) return { error: "access-removed" } as const;
  if (row.idle) return { error: "inactive" } as const;
  return { role } as const;
}

export async function checkTeacherSession(client: SupabaseClient, touch = false, database?: ReturnType<typeof getSocratoDatabase>) {
  const { data, error } = await client.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.session_id || !claims.sub || !claims.email || claims.role !== "authenticated") {
    return { error: "login-required" } as const;
  }
  const email = claims.email.trim().toLowerCase();
  const sql = database ?? getSocratoDatabase();
  // Never use a background token refresh as a sign of activity. The session
  // identifier survives refreshes and is bound to the current confirmed email.
  const [row] = await sql<SessionRow[]>`
    select g.role, g.active, coalesce(s.created_at <= g.valid_after, false) as prior_session,
      coalesce(a.last_active_at, s.created_at) <= now() - interval '720 hours' as idle
    from auth.sessions s
    join auth.users u on u.id = s.user_id
    left join socrato.teacher_access_grants g on g.email = ${email}
    left join socrato.teacher_session_activity a on a.session_id = s.id
    where s.id = ${claims.session_id} and s.user_id = ${claims.sub}
      and lower(u.email) = ${email} and u.email_confirmed_at is not null
      and u.deleted_at is null and (u.banned_until is null or u.banned_until <= now())
      and (s.not_after is null or s.not_after > now())`;
  const decision = sessionDecision(row, configuredRole(email));
  if (decision.error) return decision;
  if (touch) {
    await sql`insert into socrato.teacher_session_activity as activity (session_id, last_active_at)
      values (${claims.session_id}, now()) on conflict (session_id) do update
      set last_active_at = greatest(activity.last_active_at, excluded.last_active_at)`;
  }
  return { error: undefined, role: decision.role, email, id: claims.sub, metadata: claims.user_metadata ?? {} } as const;
}
