import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicConfiguration } from "../supabase/config.ts";

function isolatedMailer() {
  const { url, publishableKey } = getSupabasePublicConfiguration();
  // Inviting a colleague must never replace the administrator's session or PKCE cookies.
  return createClient(url, publishableKey, {
    auth: { autoRefreshToken: false, detectSessionInUrl: false, persistSession: false },
  }).auth;
}

export async function sendTeacherInvitation(
  email: string, site = process.env.NEXT_PUBLIC_SITE_URL,
  mailer?: Pick<SupabaseClient["auth"], "signInWithOtp">,
) {
  try {
    if (!site) return "configuration";
    const destination = new URL("/teacher/login?invitation=1", site);
    if (destination.protocol !== "https:" && !["localhost", "127.0.0.1"].includes(destination.hostname)) return "configuration";
    const { error } = await (mailer ?? isolatedMailer()).signInWithOtp({
      email, options: { shouldCreateUser: true, emailRedirectTo: destination.href },
    });
    if (!error) return "sent";
    if (error.status === 429) return "limited";
    return "failed";
  } catch {
    return "failed";
  }
}
