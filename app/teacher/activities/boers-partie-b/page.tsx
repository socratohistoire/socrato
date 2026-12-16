import { BoersPartieB } from "@/app/components/boers-partie-b";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
export const dynamic = "force-dynamic";
export const metadata = { title: "La guerre des Boers — Section B | Socrato" };
export default async function BoersTeacherPage() {
  const teacher = await requireTeacherActor();
  return <BoersPartieB storageScope={`teacher-${teacher.id}`} backHref="/teacher/activities/new" />;
}
