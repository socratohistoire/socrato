import { PremiereGuerreMondialePartieB } from "@/app/components/premiere-guerre-mondiale-partie-b";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
export const dynamic = "force-dynamic";
export const metadata = { title: "Première Guerre mondiale — Section B | Socrato" };
export default async function PremiereGuerreMondialeTeacherPage() {
  const teacher = await requireTeacherActor();
  return <PremiereGuerreMondialePartieB storageScope={`teacher-${teacher.id}`} backHref="/teacher/activities/new" />;
}
