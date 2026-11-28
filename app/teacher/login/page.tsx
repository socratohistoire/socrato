import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSocratoSupabaseServerClient } from "@/lib/supabase/server";
import { isTeacherAuthenticationEnabled } from "@/lib/supabase/config";
import { LoginThemeDefault } from "@/app/login-theme-default";
import { sendTeacherMagicLink, verifyTeacherEmailCode } from "./actions";
import "./teacher-login.css";

export const dynamic = "force-dynamic";

const loginErrors: Record<string, string> = {
  "invalid-email": "Inscrivez une adresse courriel valide.",
  "not-authorized": "Cette adresse n’est pas encore autorisée pour l’espace enseignant.",
  "send-failed": "Socrato n’a pas pu envoyer le courriel de connexion. Si le problème persiste, communiquez avec l’administration de Socrato.",
  "email-rate-limit": "La limite d’envoi des courriels de connexion est atteinte. Réessayez plus tard.",
  "try-later": "Trop de demandes de connexion. Attendez un peu avant de réessayer.",
  "invalid-link": "Le lien de connexion est expiré ou a déjà été utilisé. Demandez un nouveau code.",
  "invalid-code": "Le code de connexion est invalide ou expiré. Vérifiez le code du dernier courriel ou demandez-en un nouveau.",
};

export default async function TeacherLoginPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string; returnTo?: string }> }) {
  if (!isTeacherAuthenticationEnabled()) redirect("/teacher");
  const params = await searchParams;
  const returnTo = /^\/(?:teacher|admin)(?:\/|$)/.test(params.returnTo ?? "") && !params.returnTo?.includes("\\") ? params.returnTo! : "/teacher";
  const supabase = await createSocratoSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(returnTo);
  const codeRequested = params.sent === "1";
  const pendingEmail = codeRequested ? (await cookies()).get("socrato_teacher_pending_email")?.value : undefined;
  const errorMessage = params.error ? (Object.hasOwn(loginErrors, params.error) ? loginErrors[params.error] : "La connexion a échoué. Réessayez.") : null;
  return <main className="teacher-login-page"><LoginThemeDefault /><section className="teacher-login-card" aria-labelledby="teacher-login-title">
    <p className="teacher-login-brand">SOCRATO</p><h1 id="teacher-login-title">Espace enseignant</h1>
    <p className="teacher-login-intro">Connectez-vous sans mot de passe en utilisant votre adresse courriel autorisée.</p>
    {params.sent === "1" && !errorMessage ? <p className="teacher-login-success" role="status">Saisissez le code reçu dans le dernier courriel de Socrato.</p> : null}
    {errorMessage ? <p className="teacher-login-error" role="alert">{errorMessage}</p> : null}
    {codeRequested ? <form action={verifyTeacherEmailCode}>
      <input name="returnTo" type="hidden" value={returnTo} />
      {pendingEmail ? <p>Code envoyé à <strong>{pendingEmail}</strong>.</p> : <>
        <label htmlFor="teacher-code-email">Adresse courriel</label>
        <input id="teacher-code-email" name="email" type="email" autoComplete="email" required />
      </>}
      <label htmlFor="teacher-email-code">Code reçu par courriel</label>
      <input id="teacher-email-code" name="token" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required />
      <button type="submit">Se connecter</button>
    </form> : null}
    <form action={sendTeacherMagicLink}>
      <input name="returnTo" type="hidden" value={returnTo} />
      {!pendingEmail ? <>
        <label htmlFor="teacher-email">Adresse courriel</label>
        <input id="teacher-email" name="email" type="email" inputMode="email" autoComplete="email" required placeholder="nom@ecole.ca" />
      </> : null}
      <button type="submit">{codeRequested ? "Demander un nouveau code" : "Recevoir un code de connexion"}</button>
    </form>
    {pendingEmail ? <p className="teacher-login-note"><a href={`/teacher/login?returnTo=${encodeURIComponent(returnTo)}`}>Utiliser une autre adresse</a></p> : null}
    <div className="teacher-login-separator"><span>ou</span></div><button className="teacher-microsoft-pending" type="button" disabled>Continuer avec Microsoft <small>Bientôt disponible</small></button>
    <p className="teacher-login-note">Seules les adresses autorisées par l’administration de Socrato peuvent accéder à cet espace.</p>
  </section></main>;
}
