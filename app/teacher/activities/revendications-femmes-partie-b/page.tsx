import { RevendicationsFemmesPartieB } from "@/app/components/revendications-femmes-partie-b";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
export const dynamic = "force-dynamic";
export const metadata = { title: "Les revendications des femmes — Section B | Socrato" };
export default async function WomenTeacherPage() {
  const teacher = await requireTeacherActor();
  return <RevendicationsFemmesPartieB storageScope={`teacher-${teacher.id}`} backHref="/teacher/activities/new" />;
}
