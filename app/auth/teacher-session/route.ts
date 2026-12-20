import { checkTeacherSession } from "@/lib/authentication/teacher-policy";
import { isTeacherAuthenticationEnabled } from "@/lib/supabase/config";
import { createSocratoSupabaseServerClient } from "@/lib/supabase/server";

const headers = { "Cache-Control": "private, no-store" };

async function verify(touch: boolean) {
  if (!isTeacherAuthenticationEnabled()) return new Response(null, {status: 404, headers});
  try {
    const result = await checkTeacherSession(await createSocratoSupabaseServerClient(), touch);
    if (result.error) return Response.json({ reason: result.error }, {status: 401, headers});
    return new Response(null, {status: 204, headers});
  } catch {
    return new Response(null, {status: 503, headers});
  }
}

export async function GET() { return verify(false); }
export async function POST(request: Request) {
  if (request.headers.get("x-socrato-activity") !== "1" || request.headers.get("sec-fetch-site") === "cross-site") {
    return new Response(null, {status: 403, headers});
  }
  return verify(true);
}
