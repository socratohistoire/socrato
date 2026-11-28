"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSocratoSupabaseServerClient } from "@/lib/supabase/server";
import { getTeacherAccessRole } from "@/lib/authentication/teacher-access";

function readLoginFields(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const requestedReturnTo = String(formData.get("returnTo") ?? "");
  const returnTo = /^\/(?:teacher|admin)(?:\/|$)/.test(requestedReturnTo) && !requestedReturnTo.includes("\\") ? requestedReturnTo : "/teacher";
  return { email, returnTo, loginUrl: `/teacher/login?returnTo=${encodeURIComponent(returnTo)}` };
}

export async function sendTeacherMagicLink(formData: FormData) {
  const { email, returnTo, loginUrl } = readLoginFields(formData);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect(`${loginUrl}&error=invalid-email`);
  if (!await getTeacherAccessRole(email)) redirect(`${loginUrl}&error=not-authorized`);
  const requestHeaders = await headers();
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const requestOrigin = requestHeaders.get("origin");
  const origin = requestOrigin === configuredSiteUrl ? requestOrigin : configuredSiteUrl;
  const supabase = await createSocratoSupabaseServerClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${origin}/auth/callback?returnTo=${encodeURIComponent(returnTo)}` } });
  if (error) {
    console.warn("Teacher sign-in email was not sent", { code: error.code, status: error.status });
    if (error.code === "over_email_send_rate_limit") redirect(`${loginUrl}&error=email-rate-limit`);
    if (error.status === 429) redirect(`${loginUrl}&error=try-later`);
    redirect(`${loginUrl}&error=send-failed`);
  }
  redirect(`${loginUrl}&sent=1`);
}

export async function verifyTeacherEmailCode(formData: FormData) {
  const { email, returnTo, loginUrl } = readLoginFields(formData);
  const token = String(formData.get("token") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect(`${loginUrl}&sent=1&error=invalid-email`);
  if (!/^\d{6,10}$/.test(token) || !await getTeacherAccessRole(email)) {
    redirect(`${loginUrl}&sent=1&error=invalid-code`);
  }
  const supabase = await createSocratoSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) redirect(`${loginUrl}&sent=1&error=${error.status === 429 ? "try-later" : "invalid-code"}`);
  redirect(returnTo);
}
