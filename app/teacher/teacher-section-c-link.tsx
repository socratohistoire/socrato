import Link from "next/link";

export function TeacherSectionCLink({ target, creator = false, active = false }: { target?: { groupId: string; studentId: string }; creator?: boolean; active?: boolean }) {
  const query = target ? `?${new URLSearchParams({ consolidationGroup: target.groupId, consolidationStudent: target.studentId })}` : "";
  return <Link href={`/teacher/activities/section-c${query}`} className={creator ? undefined : "sidebar-nav-tile"} aria-current={active ? "page" : undefined}><span aria-hidden="true">▤</span><span>Partie C — 150 mots</span><span aria-hidden="true">→</span></Link>;
}
