"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createSocratoSupabaseServerClient } from "@/lib/supabase/server";
import { getTeacherAccessRole } from "@/lib/authentication/teacher-access";

export async function sendTeacherMagicLink(formData: FormData) {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const requestedReturnTo = String(formData.get("returnTo") ?? "");
  const returnTo = /^\/(?:teacher|admin)(?:\/|$)/.test(requestedReturnTo) ? requestedReturnTo : "/teacher";
  const loginUrl = `/teacher/login?returnTo=${encodeURIComponent(returnTo)}`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect(`${loginUrl}&error=invalid-email`);
  if (!await getTeacherAccessRole(email)) redirect(`${loginUrl}&error=not-authorized`);
  const requestHeaders = await headers();
  const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const requestOrigin = requestHeaders.get("origin");
  const origin = requestOrigin === configuredSiteUrl ? requestOrigin : configuredSiteUrl;
  const supabase = await createSocratoSupabaseServerClient();
  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: `${origin}/auth/callback?returnTo=${encodeURIComponent(returnTo)}` } });
  if (error) redirect(`${loginUrl}&error=send-failed`);
  const cookieStore = await cookies();
  cookieStore.set("socrato-teacher-pending-email", email, {
    httpOnly: true,
    secure: configuredSiteUrl.startsWith("https://"),
    sameSite: "lax",
    path: "/teacher/login",
    maxAge: 3600,
  });
  redirect(`${loginUrl}&sent=1`);
}


export async function verifyTeacherEmailCode(formData: FormData) {
  const cookieStore = await cookies();
  const email = (cookieStore.get("socrato-teacher-pending-email")?.value ?? "").trim().toLowerCase();
  const token = String(formData.get("code") ?? "").replace(/\s/g, "");
  const requestedReturnTo = String(formData.get("returnTo") ?? "");
  const returnTo = /^\/(?:teacher|admin)(?:\/|$)/.test(requestedReturnTo) ? requestedReturnTo : "/teacher";
  const loginUrl = `/teacher/login?returnTo=${encodeURIComponent(returnTo)}&sent=1`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    redirect(`/teacher/login?returnTo=${encodeURIComponent(returnTo)}&error=missing-request`);
  }
  if (!/^\d{6,10}$/.test(token)) redirect(`${loginUrl}&error=invalid-code`);
  if (!await getTeacherAccessRole(email)) redirect("/teacher/login?error=not-authorized");
  const supabase = await createSocratoSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "email" });
  if (error) redirect(`${loginUrl}&error=invalid-code`);
  cookieStore.delete("socrato-teacher-pending-email");
  redirect(returnTo);
}
