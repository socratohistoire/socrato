"use client";

import Image from "next/image";
import Link from "next/link";
import { TeacherRail } from "./teacher-rail";
import { TeacherGroupsDisclosure, type SidebarGroup } from "./teacher-groups-disclosure";
import { TeacherClassroomLink } from "./teacher-classroom-link";
import { TeacherAnecdotesLink } from "./teacher-anecdotes-link";
import { signOutTeacher } from "./logout-action";

type Props = {
  section?: "guidance" | "create" | "groups" | "anecdotes";
  groups: readonly SidebarGroup[];
  name: string;
  detail?: string | null;
  admin?: boolean;
  dashboard?: boolean;
  home?: string;
  createHref?: string;
  highlightCreationAction?: boolean;
};

export function HistorySidebar({ section, groups, name, detail, admin, dashboard, home = "/teacher",
  createHref = "/teacher/activities/new", highlightCreationAction }: Props) {
  const words = name.trim().split(/\s+/);
  const initials = (words.length > 1 ? words[0][0] + words[words.length - 1][0] : name.slice(0, 2)).toUpperCase();
  const brand = <Link className="teacher-brand" href={home} aria-label="Socrato – Retour au tableau de bord" title="Retour au tableau de bord">
    <span className="teacher-brand-lockup">
      <span className="teacher-brand-symbol">
        <Image className="socrato-brand-logo" src="/logos/socrato-logo-blanc-recadre.png" width={486} height={696} alt="Logo Socrato" priority unoptimized />
      </span>
      <span className="teacher-brand-copy">
        <strong className="teacher-brand-name">SOCRATO</strong>
        <small className="teacher-brand-subtitle">Espace enseignant</small>
      </span>
    </span>
  </Link>;

  const profile = <div className="teacher-profile">
    <span aria-hidden="true">{initials}</span>
    <div className="teacher-profile-details">
      <p><strong>{name}</strong><small>{detail ?? "Compte enseignant"}</small></p>
      {dashboard && <button type="button" className="teacher-profile-welcome-button" onClick={() => window.dispatchEvent(new Event("socrato:reopen-teacher-welcome"))}>Revoir l’accueil</button>}
      {admin && <Link className="teacher-profile-welcome-button" href="/admin/teachers">Accès des enseignants</Link>}
      <form action={signOutTeacher}><button type="submit">Se déconnecter</button></form>
    </div>
  </div>;

  return <TeacherRail brand={brand} profile={profile}>
    <Link className={`sidebar-create-action${highlightCreationAction ? " sidebar-create-action--welcome-attention" : ""}`} href={createHref} aria-label="Créer une activité"
      title="Créer une activité" aria-current={section === "create" ? "page" : undefined}>
      <svg className="sidebar-create-icon" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><path d="M13 5h27l11 11v40H13z" /><path d="M40 5v12h11M21 27h21M21 35h17M21 43h13" /><circle cx="15" cy="48" r="10" /><path d="M15 42v12M9 48h12" /></svg>
      <span>Créer une activité</span>
      <span className="sidebar-create-divider" aria-hidden="true" />
      <span className="sidebar-create-arrow" aria-hidden="true">→</span>
    </Link>
    <TeacherGroupsDisclosure groups={groups} active={section === "groups"} />
    <TeacherClassroomLink />
    <Link className="sidebar-nav-tile" href="/teacher/activities/intellectual-operations" aria-current={section === "guidance" ? "page" : undefined} title="Guidage des opérations intellectuelles">
      <span className="sidebar-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="m16 8-2.5 5.5L8 16l2.5-5.5Z"/></svg></span>
      <span>Guidage</span><span aria-hidden="true">→</span>
    </Link>
    <TeacherAnecdotesLink active={section === "anecdotes"} />
    {admin && <Link className="sidebar-nav-tile" href="/admin" title="Administration" aria-label="Administration">
      <span className="sidebar-nav-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M3 9h18L12 3 3 9ZM6 12v6m6-6v6m6-6v6M3 21h18"/></svg></span>
      <span>Administration</span><span aria-hidden="true">→</span>
    </Link>}
  </TeacherRail>;
}
