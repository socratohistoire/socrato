import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { isTeacherAuthenticationEnabled } from "@/lib/supabase/config";
import { LoginThemeDefault } from "@/app/login-theme-default";
import { sendTeacherMagicLink, verifyTeacherEmailCode } from "./actions";
import "./teacher-login.css";

export const dynamic = "force-dynamic";

const loginErrors: Record<string, string> = {
  "inactive": "Votre session a pris fin après 30 jours d’inactivité. Demandez un nouveau code pour retrouver votre espace.",
  "access-removed": "Votre accès a été retiré ou modifié. Communiquez avec l’administration de Socrato si nécessaire.",
  "invalid-email": "Inscrivez une adresse courriel valide.",
  "not-authorized": "Cette adresse n’est pas encore autorisée pour l’espace enseignant.",
  "send-failed": "Socrato n’a pas pu envoyer le courriel de connexion. Si le problème persiste, communiquez avec l’administration de Socrato.",
  "email-rate-limit": "La limite d’envoi des courriels de connexion est atteinte. Réessayez plus tard.",
  "try-later": "Trop de demandes de connexion. Attendez un peu avant de réessayer.",
  "invalid-link": "Le lien de connexion est expiré ou a déjà été utilisé. Demandez un nouveau code.",
  "invalid-code": "Le code de connexion est invalide ou expiré. Vérifiez le code du dernier courriel ou demandez-en un nouveau.",
};

export default async function TeacherLoginPage({ searchParams }: { searchParams: Promise<{ invitation?: string; sent?: string; error?: string; returnTo?: string }> }) {
  if (!isTeacherAuthenticationEnabled()) redirect("/teacher");
  const params = await searchParams;
  const returnTo = /^\/(?:teacher|admin)(?:\/|$)/.test(params.returnTo ?? "") && !params.returnTo?.includes("\\") ? params.returnTo! : "/teacher";
  const invited = params.invitation === "1";
  const codeRequested = params.sent === "1";
  const pendingEmail = codeRequested ? (await cookies()).get("socrato_teacher_pending_email")?.value : undefined;
  if (codeRequested && !pendingEmail) redirect(`/teacher/login?returnTo=${encodeURIComponent(returnTo)}`);
  const errorMessage = params.error ? (Object.hasOwn(loginErrors, params.error) ? loginErrors[params.error] : "La connexion a échoué. Réessayez.") : null;
  return <main className="teacher-login-page"><LoginThemeDefault /><section className="teacher-login-card" aria-labelledby="teacher-login-title">
    <p className="teacher-login-brand">SOCRATO</p><h1 id="teacher-login-title">Espace enseignant</h1>
    <p className="teacher-login-intro">{invited ? "Bienvenue dans Socrato ! Saisissez l’adresse qui a reçu l’invitation et le code du courriel." : "Connectez-vous sans mot de passe en utilisant votre adresse courriel autorisée."}</p>
    {params.sent === "1" && !errorMessage ? <p className="teacher-login-success" role="status">Saisissez le code reçu dans le dernier courriel de Socrato.</p> : null}
    {errorMessage ? <p className="teacher-login-error" role="alert">{errorMessage}</p> : null}
    {codeRequested || invited ? <form action={verifyTeacherEmailCode}>
      <input name="returnTo" type="hidden" value={returnTo} />
      {invited ? <>
        <input type="hidden" name="invitation" value="1" />
        <label htmlFor="invited-email">Adresse courriel</label>
        <input id="invited-email" name="email" type="email" autoComplete="email" required />
      </> : <p>Code envoyé à <strong>{pendingEmail}</strong>.</p>}
      <label htmlFor="teacher-email-code">Code reçu par courriel</label>
      <input id="teacher-email-code" name="token" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required />
      <button type="submit">Se connecter</button>
    </form> : null}
    {!invited && <form action={sendTeacherMagicLink}>
      <input name="returnTo" type="hidden" value={returnTo} />
      {!pendingEmail ? <>
        <label htmlFor="teacher-email">Adresse courriel</label>
        <input id="teacher-email" name="email" type="email" inputMode="email" autoComplete="email" required placeholder="nom@ecole.ca" />
      </> : null}
      <button type="submit">{codeRequested ? "Demander un nouveau code" : "Recevoir un code de connexion"}</button>
    </form>}
    {!codeRequested && <p className="teacher-login-note"><a href={invited ? "/teacher/login" : "/teacher/login?invitation=1"}>{invited ? "Code expiré ? Demander un nouveau code" : "J’ai déjà reçu un code d’invitation"}</a></p>}
    {pendingEmail ? <p className="teacher-login-note"><a href={`/teacher/login?returnTo=${encodeURIComponent(returnTo)}`}>Utiliser une autre adresse</a></p> : null}
    <div className="teacher-login-separator"><span>ou</span></div><button className="teacher-microsoft-pending" type="button" disabled>Continuer avec Microsoft <small>Bientôt disponible</small></button>
    <p className="teacher-login-note">Seules les adresses autorisées par l’administration de Socrato peuvent accéder à cet espace.</p>
  </section></main>;
}
