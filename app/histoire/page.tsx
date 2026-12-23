import TeacherDashboardPage from "../teacher/page";
import TeacherLayout from "../teacher/layout";
export const dynamic = "force-dynamic";
export default function Histoire() {
  return (
    <TeacherLayout>
      <TeacherDashboardPage
        searchParams={Promise.resolve({ matiere: "histoire" })}
      />
    </TeacherLayout>
  );
}
