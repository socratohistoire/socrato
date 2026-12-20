"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSocratoSupabaseServerClient } from "@/lib/supabase/server";
import { getTeacherAccessRole } from "@/lib/authentication/teacher-policy";

const pendingEmailCookie = "socrato_teacher_pending_email";
const pendingEmailOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/teacher/login",
} as const;

async function readLoginFields(formData: FormData) {
  const cookieStore = await cookies();
  const submittedEmail = formData.get("email");
  const email = String(submittedEmail ?? cookieStore.get(pendingEmailCookie)?.value ?? "").trim().toLowerCase();
  const requestedReturnTo = String(formData.get("returnTo") ?? "");
  const returnTo = /^\/(?:teacher|admin)(?:\/|$)/.test(requestedReturnTo) && !requestedReturnTo.includes("\\") ? requestedReturnTo : "/teacher";
  return { email, submittedEmail, cookieStore, returnTo, loginUrl: `/teacher/login?returnTo=${encodeURIComponent(returnTo)}` };
}

export async function sendTeacherMagicLink(formData: FormData) {
  const { email, submittedEmail, cookieStore, returnTo, loginUrl } = await readLoginFields(formData);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect(`${loginUrl}&error=invalid-email`);
  if (!await getTeacherAccessRole(email)) redirect(`${loginUrl}&error=not-authorized`);
  const requestHeaders = await headers();
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const requestOrigin = requestHeaders.get("origin");
  const origin = requestOrigin === configuredSiteUrl ? requestOrigin : configuredSiteUrl;
  const supabase = await createSocratoSupabaseServerClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${origin}/auth/callback?returnTo=${encodeURIComponent(returnTo)}` } });
  if (error) {
    const retryUrl = submittedEmail === null ? `${loginUrl}&sent=1` : loginUrl;
    console.warn("Teacher sign-in email was not sent", { code: error.code, status: error.status });
    if (error.code === "over_email_send_rate_limit") redirect(`${retryUrl}&error=email-rate-limit`);
    if (error.status === 429) redirect(`${retryUrl}&error=try-later`);
    redirect(`${retryUrl}&error=send-failed`);
  }
  cookieStore.set(pendingEmailCookie, email, { ...pendingEmailOptions, maxAge: 3600 });
  redirect(`${loginUrl}&sent=1`);
}

export async function verifyTeacherEmailCode(formData: FormData) {
  const { email, cookieStore, returnTo, loginUrl } = await readLoginFields(formData);
  const retryUrl = loginUrl + (formData.get("invitation") === "1" ? "&invitation=1" : "&sent=1");
  const token = String(formData.get("token") ?? "").trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect(`${retryUrl}&error=invalid-email`);
  if (!/^\d{6,10}$/.test(token) || !await getTeacherAccessRole(email)) {
    redirect(`${retryUrl}&error=invalid-code`);
  }
  const supabase = await createSocratoSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) redirect(`${retryUrl}&error=${error.status === 429 ? "try-later" : "invalid-code"}`);
  cookieStore.set(pendingEmailCookie, "", { ...pendingEmailOptions, maxAge: 0 });
  redirect(returnTo);
}
