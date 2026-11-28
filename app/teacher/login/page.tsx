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
  "invalid-link": "Le lien de connexion est expiré ou a déjà été utilisé. Demandez un nouveau courriel.",
  "invalid-code": "Le code de connexion est invalide ou expiré. Vérifiez le code du dernier courriel ou demandez-en un nouveau.",
};

export default async function TeacherLoginPage({ searchParams }: { searchParams: Promise<{ sent?: string; error?: string; returnTo?: string }> }) {
  if (!isTeacherAuthenticationEnabled()) redirect("/teacher");
  const params = await searchParams;
  const returnTo = /^\/(?:teacher|admin)(?:\/|$)/.test(params.returnTo ?? "") && !params.returnTo?.includes("\\") ? params.returnTo! : "/teacher";
  const supabase = await createSocratoSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (user) redirect(returnTo);
  const errorMessage = params.error ? (Object.hasOwn(loginErrors, params.error) ? loginErrors[params.error] : "La connexion a échoué. Réessayez.") : null;
  return <main className="teacher-login-page"><LoginThemeDefault /><section className="teacher-login-card" aria-labelledby="teacher-login-title">
    <p className="teacher-login-brand">SOCRATO</p><h1 id="teacher-login-title">Espace enseignant</h1>
    <p className="teacher-login-intro">Connectez-vous sans mot de passe en utilisant votre adresse courriel autorisée.</p>
    {params.sent === "1" && !errorMessage ? <p className="teacher-login-success" role="status">Consultez le dernier courriel de Socrato. Vous pouvez saisir le code reçu ou ouvrir le lien si le courriel en contient un.</p> : null}
    {errorMessage ? <p className="teacher-login-error" role="alert">{errorMessage}</p> : null}
    {params.sent === "1" ? <form action={verifyTeacherEmailCode}>
      <input name="returnTo" type="hidden" value={returnTo} />
      <label htmlFor="teacher-code-email">Adresse courriel</label>
      <input id="teacher-code-email" name="email" type="email" autoComplete="email" required />
      <label htmlFor="teacher-email-code">Code reçu par courriel</label>
      <input id="teacher-email-code" name="token" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6,10}" maxLength={10} required />
      <button type="submit">Se connecter</button>
    </form> : null}
    <form action={sendTeacherMagicLink}><input name="returnTo" type="hidden" value={returnTo}/><label htmlFor="teacher-email">Adresse courriel</label><input id="teacher-email" name="email" type="email" inputMode="email" autoComplete="email" required placeholder="nom@ecole.ca"/><button type="submit">{params.sent === "1" ? "Demander un nouveau courriel" : "Recevoir un courriel de connexion"}</button></form>
    <div className="teacher-login-separator"><span>ou</span></div><button className="teacher-microsoft-pending" type="button" disabled>Continuer avec Microsoft <small>Bientôt disponible</small></button>
    <p className="teacher-login-note">Seules les adresses autorisées par l’administration de Socrato peuvent accéder à cet espace.</p>
  </section></main>;
}
