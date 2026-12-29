import { LOCAL_TEACHER_ID } from "../academic-context/index.ts";
import { isTeacherAuthenticationEnabled } from "../supabase/config.ts";
import { createSocratoSupabaseServerClient } from "../supabase/server.ts";
import { checkTeacherSession, type TeacherAccessRole } from "./teacher-policy.ts";

export type TeacherActor = { id: string; identityProviderSubject: string; displayName: string; email: string | null; onboardingCompletedAt: string | null; subjects?: string[]; role?: TeacherAccessRole };

export async function requireTeacherActor(): Promise<TeacherActor> {
  if (!isTeacherAuthenticationEnabled() && process.env.NODE_ENV === "production") {
    throw new Error("L’accès enseignant n’est pas configuré.");
  }
  if (!isTeacherAuthenticationEnabled()) return { id: LOCAL_TEACHER_ID, identityProviderSubject: "local-demo-teacher", displayName: "Enseignante fictive", email: null, onboardingCompletedAt: null };
  const access = await checkTeacherSession(await createSocratoSupabaseServerClient());
  if (access.error) throw new Error("Une connexion enseignante valide est requise.");
  const { id, email, role, metadata } = access;
  const emailName = email.split("@")[0]?.replace(/[._-]+/g, " ").trim();
  return {
    id: `teacher-${id}`, identityProviderSubject: id, email, role,
    displayName: typeof metadata.full_name === "string" && metadata.full_name.trim() ? metadata.full_name.trim() : emailName || "Enseignant Socrato",
    subjects: Array.isArray(metadata.socrato_subjects) ? metadata.socrato_subjects.filter((s:unknown)=>s==="francais"||s==="francais3"||s==="histoire") : ["histoire"],
    onboardingCompletedAt: typeof metadata.socrato_onboarding_completed_at === "string" ? metadata.socrato_onboarding_completed_at : null,
  };
}
