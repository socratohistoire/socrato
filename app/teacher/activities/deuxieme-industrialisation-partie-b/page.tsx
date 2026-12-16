import { DeuxiemeIndustrialisationPartieB } from "@/app/components/deuxieme-industrialisation-partie-b";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";

export const dynamic = "force-dynamic";
export const metadata = { title: "La deuxième phase d’industrialisation — Section B | Socrato" };

export default async function TeacherPage() {
  const teacher = await requireTeacherActor();
  return <DeuxiemeIndustrialisationPartieB storageScope={`teacher-${teacher.id}`} backHref="/teacher/activities/new" />;
}
