import Image from "next/image";
import Link from "next/link";
import { requireAdminActor } from "@/lib/authentication/teacher-access";
import { readPilot } from "@/lib/server/history-diagnostics";
import { examples, questions } from "@/lib/history-diagnostics/examples";
import { ThemeToggle } from "../../eleve/tableau-de-bord/theme-toggle";
import home from "../admin-home.module.css";
import { Workspace } from "./workspace";

export default async function Diagnostics() {
  const actor = await requireAdminActor();
  const pilot = await readPilot(actor.id);
  return <main className={home.home}>
    <header className={home.header}>
      <div className={home.row}>
        <Link href="/admin" className={home.brand} aria-label="Administration Socrato">
          <Image src="/logos/socrato-logo-blanc-recadre.png" alt="" width={34} height={49} unoptimized priority/>
          <span className="socrato-wordmark">SOCRATO</span>
        </Link>
        <ThemeToggle/>
        <Link href="/admin/revisions" className={home.teacher}>Banque de révisions</Link>
        <Link href="/admin" className={home.teacher}>← Administration</Link>
      </div>
    </header>
    <Workspace samples={examples} questions={questions} rows={pilot.rows} status={pilot.status}
      configured={process.env.SOCRATO_PEDAGOGICAL_ANALYZER==="openai" && !!process.env.OPENAI_API_KEY}/>
  </main>;
}
