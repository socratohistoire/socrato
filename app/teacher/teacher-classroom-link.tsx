import Link from "next/link";

export function TeacherClassroomLink() {
  return <Link className="sidebar-nav-tile" title="Mode classe" aria-label="Mode classe" href="/teacher/activities/new?mode=classroom">
    <span className="sidebar-nav-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M2 4h20M4 4v12h16V4M12 16v5m-5 0 5-5 5 5" />
        <path d="m10 7 5 3-5 3z" />
      </svg>
    </span>
    <span>Mode classe</span><span aria-hidden="true">→</span>
  </Link>;
}
