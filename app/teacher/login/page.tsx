import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createSocratoSupabaseServerClient } from "@/lib/supabase/server";
import { isTeacherAuthenticationEnabled } from "@/lib/supabase/config";
import { LoginThemeDefault } from "@/app/login-theme-default";
import { sendTeacherMagicLink, verifyTeacherEmailCode } from "./actions";
import "./teacher-login.css";

export const dynamic = "force-dynamic";

export default async function TeacherLoginPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string; returnTo?: string }> }) {
  if (!isTeacherAuthenticationEnabled()) redirect("/teacher");
  const params = await searchParams;
  const returnTo = /^\/(?:teacher|admin)(?:\/|$)/.test(params.returnTo ?? "") ? params.returnTo! : "/teacher";
  const supabase = await createSocratoSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(returnTo);
  const pendingEmail = (await cookies()).get("socrato-teacher-pending-email")?.value;
  if (params.sent === "1" && !pendingEmail) {
    redirect(`/teacher/login?returnTo=${encodeURIComponent(returnTo)}&error=missing-request`);
  }
  const awaitingCode = params.sent === "1";
  const errorMessage = params.error === "missing-request" ? "La demande de connexion a expiré. Demandez un nouveau courriel pour continuer." : params.error === "invalid-code" ? "Ce code est incorrect ou expiré. Vérifiez le dernier courriel reçu ou demandez un nouveau code." : params.error === "send-failed" ? "Le courriel n’a pas pu être envoyé. Réessayez dans un instant." : params.error === "invalid-email" ? "Inscrivez une adresse courriel valide." : params.error === "not-authorized" ? "Cette adresse n’est pas encore autorisée pour l’espace enseignant." : params.error ? "Le lien n’a pas pu être utilisé. Réessayez." : null;
  return <main className="teacher-login-page"><LoginThemeDefault /><section className="teacher-login-card" aria-labelledby="teacher-login-title">
    <p className="teacher-login-brand">SOCRATO</p><h1 id="teacher-login-title">Espace enseignant</h1>
    <p className="teacher-login-intro">Connectez-vous sans mot de passe. Vous recevrez un courriel contenant un code ou un lien de connexion.</p>
    {awaitingCode ? <p className="teacher-login-success" role="status">Courriel envoyé{pendingEmail ? ` à ${pendingEmail}` : ""}. Saisissez le code reçu ci-dessous. Si le courriel contient un lien de connexion, vous pouvez aussi l’ouvrir.</p> : null}
    {errorMessage ? <p className="teacher-login-error" role="alert">{errorMessage}</p> : null}
    {awaitingCode ? <>
      <form action={verifyTeacherEmailCode}>
        <input name="returnTo" type="hidden" value={returnTo}/>
        <label htmlFor="teacher-code">Code reçu par courriel</label>
        <input id="teacher-code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,19}" maxLength={19} required autoFocus placeholder="Saisissez le code"/>
        <button type="submit">Valider le code et me connecter</button>
      </form>
      <Link className="teacher-login-restart" href={`/teacher/login?returnTo=${encodeURIComponent(returnTo)}`}>Renvoyer un courriel ou changer d’adresse</Link>
    </> : <form action={sendTeacherMagicLink}>
      <input name="returnTo" type="hidden" value={returnTo}/>
      <label htmlFor="teacher-email">Adresse courriel</label>
      <input id="teacher-email" name="email" type="email" inputMode="email" autoComplete="email" defaultValue={pendingEmail ?? ""} required placeholder="nom@ecole.ca"/>
      <button type="submit">Recevoir le courriel de connexion</button>
    </form>}
    <div className="teacher-login-separator"><span>ou</span></div><button className="teacher-microsoft-pending" type="button" disabled>Continuer avec Microsoft <small>Bientôt disponible</small></button>
    <p className="teacher-login-note">Seules les adresses autorisées par l’administration de Socrato peuvent accéder à cet espace.</p>
  </section></main>;
}
