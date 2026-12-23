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
export default async function FrenchPage() {
  const actor = await requireTeacherActor();
  if (!actor.onboardingCompletedAt) redirect("/teacher");
  const data = await teacherData(actor.id);
  return (
    <>
      <TeacherSessionMonitor />
      <TeacherWelcomeWizard
        initiallyOpen={false}
        teacherName={actor.displayName}
        initialSubjects={actor.subjects}
      />
      <Teacher
        {...data}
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
