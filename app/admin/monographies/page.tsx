import Link from "next/link";
import { SECONDARY_FOUR_PERIODS } from "@/lib/pedagogical-reference/secondary-four";
import "../pedagogical-reference/pedagogical-reference.css";
import { NotionDirectory } from "./notion-directory";

// Seules les deux premières périodes ont des dossiers rédigés.
const periods = SECONDARY_FOUR_PERIODS
  .filter(period => period.id === "1840-1896" || period.id === "1896-1945")
  .map(period => ({
    label: period.officialPeriodLabel,
    headings: period.knowledgeHeadings.map(({ id, officialLabel }) => ({ id, name: officialLabel })),
  }));

export default async function MonographsPage({ searchParams }: { searchParams: Promise<{ vue?: string }> }) {
  const approval = (await searchParams).vue === "approbations";
  return <main className="reference-admin">
    <header className="reference-admin__header">
      <div><p>Administration</p><h1>{approval ? "Approbations" : "Monographies"}</h1>
        <span>{approval ? "Choisissez une notion pour consulter son dossier d’approbation." : "Choisissez une notion pour lire sa monographie."}</span>
      </div>
      <div className="reference-admin__header-actions">
        <Link href="/admin">← Administration</Link>
        <Link href="/teacher">Espace enseignant</Link>
      </div>
    </header>
    <NotionDirectory periods={periods} section={approval ? "appropriation" : "lecture"}/>
  </main>;
}
