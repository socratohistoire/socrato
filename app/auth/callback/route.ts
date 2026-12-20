import { type EmailOtpType } from "@supabase/supabase-js";
import { NextResponse, type NextRequest } from "next/server";
import { createSocratoSupabaseServerClient } from "@/lib/supabase/server";

function safeReturnPath(value: string | null) { return value && /^\/(?:teacher|admin)(?:\/|$)/.test(value) && !value.includes("\\") ? value : "/teacher"; }

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;
  const supabase = await createSocratoSupabaseServerClient();
  const result = code ? await supabase.auth.exchangeCodeForSession(code) : tokenHash && type ? await supabase.auth.verifyOtp({ token_hash: tokenHash, type }) : { error: new Error("Lien incomplet") };
  if (result.error) return NextResponse.redirect(new URL("/teacher/login?error=invalid-link", url.origin));
  return NextResponse.redirect(new URL(safeReturnPath(url.searchParams.get("returnTo")), url.origin));
}
