import Image from "next/image";
import Link from "next/link";
import { ThemeToggle } from "../eleve/tableau-de-bord/theme-toggle";
import styles from "./admin-home.module.css";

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
