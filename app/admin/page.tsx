import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "../eleve/tableau-de-bord/theme-toggle";
import styles from "./admin-home.module.css";

const subjects = [
  {
    title: "Socrato Histoire",
    description: "Histoire du Québec et du Canada",
    href: "/histoire",
    illustration: <>
      <path d="M7 25 36 9l29 16v4H7zM13 25h46M10 59h52M6 64h60" />
      <circle cx="36" cy="19" r="3" />
      {[13, 26, 39, 52].map(x => <g key={x} transform={`translate(${x} 32)`}>
        <path d="M-1 0h9M0 3h7M1 3v18m5-18v18M0 21h7m-8 3h9" />
      </g>)}
    </>,
  },
  {
    title: "Socrato Français",
    description: "Rédaction et correction de textes",
    href: "/francais",
    illustration: <>
      <path d="M8 25q12-3 23 3m18-3q7-2 15 0v33q-15-4-28 3-13-7-28-3zM36 46v15" />
      <path d="M14 33q7-1 13 1m-13 6q6-1 11 1m-11 6q7-1 14 2m15-2q7-3 15-2m-15 9q7-3 15-2" />
      <path d="M29 36Q30 13 59 6l-5 12-8 4 6-1q-8 14-23 15ZM26 43q6-14 23-28" />
    </>,
  },
];

const sections = [
  {
    title: "Accès des enseignants",
    description: "Inviter un collègue ou gérer ses accès.",
    href: "/admin/teachers",
    icon: <><circle cx="9" cy="7.5" r="3.5"/><path d="M2 20v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2M16 4.5a3.5 3.5 0 0 1 0 6.5m2 2.5a5 5 0 0 1 4 5V20"/></>,
  },
  {
    title: "Référentiel pédagogique",
    description: "Parcourir les quatre périodes et leurs notions historiques.",
    href: "/admin/pedagogical-reference",
    icon: <><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/></>,
  },
  {
    title: "Monographies",
    description: "Lire les textes et les sources de chaque notion.",
    href: "/admin/monographies",
    icon: <><path d="M12 6C9.5 3.5 5 3.5 2 4.5v14c3-1 7.5-1 10 1.5 2.5-2.5 7-2.5 10-1.5v-14C19 3.5 14.5 3.5 12 6Zm0 0v14"/></>,
  },
  {
    title: "Banque de questions",
    description: "Retrouver les questions par période ou par notion.",
    href: "/admin/pedagogical-reference/questions",
    icon: <><path d="M8 18H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3h14a3 3 0 0 1 3 3v9a3 3 0 0 1-3 3h-6l-5 4zM9.5 8a2.6 2.6 0 1 1 4 2.2c-1 .6-1.5 1-1.5 1.8m0 3h.01"/></>,
  },
  {
    title: "Documents historiques",
    description: "Consulter les extraits, les images et les cartes.",
    href: "/admin/pedagogical-reference/documents",
    icon: <><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="1.6"/><path d="m3 17 4-4 3 3 6-6 5 5"/></>,
  },
  {
    title: "Approbations",
    description: "Vérifier les dossiers avant de les approuver.",
    href: "/admin/monographies?vue=approbations",
    icon: <><rect x="8" y="2" width="8" height="4" rx="1.5"/><path d="M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2M8 13l3 3 5-6"/></>,
  },
  {
    title: "Validation des diagnostics",
    description: "Distinguer les connaissances du raisonnement en histoire.",
    href: "/admin/diagnostics",
    icon: <><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10l2 2 4-4"/></>,
  },
  {
    title: "Banque de révisions",
    description: "Essayer les révisions ciblées proposées après une activité.",
    href: "/admin/revisions",
    icon: <><path d="M3 4h6l3 2 3-2h6v15h-6l-3 2-3-2H3zM12 6v15M6 9h3m-3 4h3m6 0 1.5 1.5L19 10"/></>,
  },
];

export default function AdminHome() {
  return <main className={styles.home}>
    <header className={styles.header}>
      <div className={styles.row}>
        <Link href="/" className={styles.brand} aria-label="Accueil Socrato">
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={34} height={49} unoptimized priority/>
          <span className="socrato-wordmark">SOCRATO</span>
        </Link>
        <ThemeToggle />
        <Link className={styles.teacher} href="/teacher">Espace enseignant <span aria-hidden="true">→</span></Link>
      </div>
    </header>
    <div className={styles.content}>
      <h1>Administration</h1>
      <nav aria-label="Espaces enseignants par matière" className={styles.subjects}>
        {subjects.map(subject => <Link key={subject.href} href={subject.href} prefetch={false} className={styles.subject}>
          <svg className={styles.illustration} aria-hidden="true" viewBox="0 0 72 72" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {subject.illustration}
          </svg>
          <span>
            <strong>{subject.title}</strong>
            <span className={styles.subtitle}>{subject.description}</span>
          </span>
          <svg className={styles.enter} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M4 12h16m-7-7 7 7-7 7" />
          </svg>
        </Link>)}
      </nav>
      <h2>Gestion et ressources</h2>
      <nav aria-label="Sections de l’administration" className={styles.grid}>
        {sections.map(section => <Link key={section.href} href={section.href} className={styles.tile} prefetch={false}>
          <span className={styles.icon} aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{section.icon}</svg>
          </span>
          <svg className={styles.arrow} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 19 19 5M6 5h13v13"/></svg>
          <strong>{section.title}</strong>
          <span className={styles.description}>{section.description}</span>
        </Link>)}
      </nav>
    </div>
  </main>;
}
