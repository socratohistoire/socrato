import Link from "next/link";
import { getSocratoDatabase } from "@/lib/server/database";
import { requireAdminActor, type TeacherAccessRole } from "@/lib/authentication/teacher-access";
import { configuredAdminEmails, configuredTeacherEmails, configuredRole } from "@/lib/authentication/teacher-policy";
import { resendTeacherInvitation, revokeTeacherAccess, saveTeacherAccess } from "./actions";
import { AccessButton } from "./submit";
import "./teachers.css";

export const dynamic = "force-dynamic";

const notices = new Map([
  ["sent", "Invitation transmise au service de courriel. Votre collègue peut utiliser le code reçu pour se connecter."],
  ["revoked", "Accès retiré sur tous les appareils. Les groupes et les activités sont conservés."],
  ["existing", "Cette personne a déjà accès à Socrato. Vous pouvez lui renvoyer une invitation dans la liste."],
  ["invalid", "Vérifiez l’adresse courriel et le rôle choisi."],
  ["self", "Vous ne pouvez pas modifier votre propre accès."],
  ["inactive", "L’accès a été retiré. Invitez à nouveau cette personne pour le réactiver."],
  ["limited", "Accès enregistré. Le service limite les envois. Attendez avant de renvoyer l’invitation."],
  ["failed", "Accès enregistré, mais l’envoi n’a pas pu être confirmé. Vérifiez le service de courriel et renvoyez l’invitation."],
  ["configuration", "Accès enregistré. Configurez l’adresse du site Socrato avant de renvoyer l’invitation."],
]);
type Teacher = { email: string; role: TeacherAccessRole; active: boolean };

export default async function TeachersAdminPage({ searchParams }: { searchParams: Promise<{status?: string}> }) {
  const actor = await requireAdminActor();
  const sql = getSocratoDatabase();
  const directory = new Map<string, Teacher>();
  for (const email of [...configuredTeacherEmails(), ...configuredAdminEmails()]) {
    directory.set(email, { email, role: configuredRole(email)!, active: true });
  }
  for (const row of await sql<Teacher[]>`select email, role, active from socrato.teacher_access_grants`) directory.set(row.email, row);
  const teachers = [...directory.values()].sort((a,b) => Number(b.active)-Number(a.active) || a.email.localeCompare(b.email, "fr"));
  const status = (await searchParams).status ?? "";
  const message = notices.get(status);
  return <main className="teachers-admin"><section>
    <header><div><p>Administration Socrato</p><h1>Accès des enseignants</h1>
      <span>Chaque personne invitée reçoit un code par courriel. Après 30 jours d’inactivité, un nouveau code est nécessaire.</span>
    </div><nav><Link href="/admin">← Administration</Link><Link href="/teacher">Mon espace enseignant</Link></nav></header>
    <form className="teacher-access-form" action={saveTeacherAccess}>
      <label>Adresse courriel<input name="email" type="email" required maxLength={254} placeholder="prenom.nom@ecole.ca" /></label>
      <label>Rôle<select name="role" defaultValue="teacher"><option value="teacher">Enseignant</option><option value="admin">Administrateur</option></select></label>
      <AccessButton>Inviter par courriel</AccessButton>
    </form>
    {message && <p role={["sent","revoked","existing"].includes(status) ? "status" : "alert"}>{message}</p>}
    <div className="teacher-access-list"><h2>Accès et invitations</h2>
      <ul>{teachers.map(({ email, role, active }) => <li key={email}>
        <div><strong>{email}</strong><span>{role === "admin" ? "Administration" : "Enseignement"} · {active ? "Accès actif" : "Accès retiré"}</span></div>
        {email === actor.email ? <span>Votre compte</span> : active ? <div className="access-controls">
          <form action={resendTeacherInvitation}><input type="hidden" name="email" value={email}/><AccessButton>Renvoyer l’invitation</AccessButton></form>
          <form action={revokeTeacherAccess}><input type="hidden" name="email" value={email}/><AccessButton confirmEmail={email}>Retirer l’accès</AccessButton></form>
        </div> : <span>Pour réactiver cet accès, invitez à nouveau cette personne.</span>}
      </li>)}</ul>
    </div>
    <footer><Link href="/admin/pedagogical-reference">Référentiel pédagogique</Link></footer>
  </section></main>;
}
