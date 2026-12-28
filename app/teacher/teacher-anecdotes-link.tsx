import Link from "next/link";

export function TeacherAnecdotesLink({ active }: { active?: boolean }) {
  return <Link className="sidebar-nav-tile" title="Anecdotes historiques" aria-label="Anecdotes historiques" aria-current={active ? "page" : undefined} href="/teacher/anecdotes">
    <span className="sidebar-nav-icon" aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1v14" />
        <path d="M6 9h2m-2 4h2m8-4h2m-2 4h2" />
      </svg>
    </span>
    <span>Anecdotes historiques</span><span aria-hidden="true">→</span>
  </Link>;
}
