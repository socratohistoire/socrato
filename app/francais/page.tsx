import { revalidatePath } from "next/cache";
import { requireAdminActor } from "@/lib/authentication/teacher-access";
import { getSocratoDatabase } from "@/lib/server/database";
import { writingSchema } from "@/lib/francais/schema";
import { Activation } from "./activation";
import { redirect } from "next/navigation";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { teacherData } from "@/lib/francais/store";
import { TeacherSessionMonitor } from "../teacher-session-monitor";
import { listCodes, addPupil } from "./group-actions";
import { Teacher } from "./teacher";
import { signOutTeacher } from "../teacher/logout-action";
import { TeacherWelcomeWizard } from "../teacher/teacher-welcome-wizard";
import "../teacher/teacher-dashboard.css";
import "./writing.css";
import "./teacher.css";

export const dynamic = "force-dynamic";
async function activateWriting() {
  "use server";
  await requireAdminActor();
  if (process.env.NODE_ENV !== "development") return "Activation réservée au serveur local.";
  try {
    const { installWriting } = await import("@/lib/francais/install");
    await installWriting(getSocratoDatabase());
  } catch (error) {
    console.error("Activation du français", (error as { code?: string }).code ?? "installation incomplète");
    return "L’activation n’a pas abouti. Vérifiez les droits et les migrations de la base de données.";
  }
  revalidatePath("/francais");
  return "";
}

export default async function FrenchPage() {
  const actor = await requireTeacherActor();
  if (!actor.onboardingCompletedAt) redirect("/teacher");
  const schema = await writingSchema(getSocratoDatabase());
  const data = schema === "ready" ? await teacherData(actor.id) : { groups: [], tasks: [] };
  const canInstall = actor.role === "admin" && process.env.NODE_ENV === "development" && schema === "missing";
  return (
    <>
      <TeacherSessionMonitor />
      <TeacherWelcomeWizard
        initiallyOpen={false}
        teacherName={actor.displayName}
        initialSubjects={actor.subjects}
      />
      <Teacher
        subjects={actor.subjects}
        key={schema}
        {...data}
        setup={schema !== "ready" && <>
          <h2>Socrato Français</h2>
          {canInstall ? <Activation activate={activateWriting} /> : (
            <p>Les assignations et la sauvegarde des textes sont indisponibles. L’administrateur doit terminer l’installation du module de français.</p>
          )}
        </>}
        codesAction={listCodes}
        addAction={addPupil}
        name={actor.displayName}
        isAdmin={actor.role === "admin"}
        logout={
          <form action={signOutTeacher}>
            <button>Se déconnecter</button>
          </form>
        }
      />
    </>
  );
}
