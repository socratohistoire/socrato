import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { checkTeacherSession } from "./lib/authentication/teacher-policy";

export async function proxy(request: NextRequest) {
  if (process.env.SOCRATO_TEACHER_AUTH_ENABLED !== "enabled") {
    return process.env.NODE_ENV === "production"
      ? new NextResponse("Connexion temporairement indisponible.", { status: 503 })
      : NextResponse.next();
  }
  const login = request.nextUrl.pathname === "/teacher/login";
  const admin = request.nextUrl.pathname.startsWith("/admin");
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return new NextResponse("Connexion temporairement indisponible.", { status: 503 });
  let response = NextResponse.next({ request });
  const client = createServerClient(url, key, { cookies: {
    getAll: () => request.cookies.getAll(),
    setAll: (values) => {
      values.forEach(({ name, value }) => request.cookies.set(name, value));
      const next = NextResponse.next({ request });
      response.cookies.getAll().forEach(cookie => next.cookies.set(cookie));
      values.forEach(({ name, value, options }) => next.cookies.set(name, value, options));
      response = next;
    },
  } });
  function go(path: string) {
    const redirect = NextResponse.redirect(new URL(path, request.url), 303);
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie));
    redirect.headers.set("Cache-Control", "private, no-store");
    return redirect;
  }

  try {
    const prefetch = request.headers.has("next-router-prefetch") || request.headers.get("purpose") === "prefetch";
    const interactive = request.method === "POST" || request.headers.get("sec-fetch-mode") === "navigate";
    const session = await checkTeacherSession(client, !login && !prefetch && interactive);
    if (session.error) {
      if (session.error !== "login-required") await client.auth.signOut({ scope: "local" });
      if (login) return response;
      const params = new URLSearchParams();
      if (session.error !== "login-required") params.set("error", session.error);
      if (admin) params.set("returnTo", request.nextUrl.pathname);
      return go("/teacher/login" + (params.size ? "?" + params : ""));
    }
    if (admin && session.role !== "admin") return go("/teacher");
    if (login) return go("/teacher");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch {
    return new NextResponse("Impossible de vérifier votre accès. Réessayez dans un instant.", { status: 503 });
  }
}

export const config = { matcher: ["/teacher/:path*", "/admin/:path*", "/francais", "/histoire"] };
