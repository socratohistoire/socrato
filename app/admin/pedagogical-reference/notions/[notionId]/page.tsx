import { URBAN_AREAS_HISTORICAL_RECORD } from "@/lib/pedagogical-reference/records/milieux-urbains";
import { SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD } from "@/lib/pedagogical-reference/records/second-industrialization";
import { CANADA_1896_1945_HISTORICAL_RECORDS } from "@/lib/pedagogical-reference/records/canada-1896-1945";
import { AGRICULTURE_HISTORICAL_RECORD, FORESTRY_HISTORICAL_RECORD, INDUSTRIALIZATION_HISTORICAL_RECORD } from "@/lib/pedagogical-reference/records/economic-transformations";
import Link from "next/link";
import { ACTE_UNION_HISTORICAL_RECORD, BRITISH_NORTH_AMERICA_ACT_HISTORICAL_RECORD, CATHOLIC_CHURCH_PRESENCE_HISTORICAL_RECORD, COLONIAL_ECONOMY_HISTORICAL_RECORD, FEDERAL_PROVINCIAL_RELATIONS_HISTORICAL_RECORD, INDIAN_AFFAIRS_HISTORICAL_RECORD, MIGRATIONS_HISTORICAL_RECORD, NATIONAL_POLICY_HISTORICAL_RECORD, RESPONSIBLE_GOVERNMENT_HISTORICAL_RECORD, SOCIOCULTURAL_MANIFESTATIONS_HISTORICAL_RECORD, WOMEN_ROLE_HISTORICAL_RECORD, getSecondaryFourKnowledgeHeading, getSecondaryFourPeriod } from "@/lib/pedagogical-reference";
import { NotionTabs, type NotionSectionId, NOTION_SECTIONS } from "../../notion-tabs";
import { ReferenceValidationView } from "../../reference-validation-view";
import "../../pedagogical-reference.css";

function isNotionSection(value: string | undefined): value is NotionSectionId {
  return NOTION_SECTIONS.some(([id]) => id === value);
}

export default async function PedagogicalReferenceNotionPage({ params, searchParams }: { params: Promise<{ notionId: string }>; searchParams: Promise<{ section?: string }> }) {
  const [{ notionId }, query] = await Promise.all([params, searchParams]);
  const heading = getSecondaryFourKnowledgeHeading(notionId);
  const period = heading ? getSecondaryFourPeriod(heading.periodId) : undefined;
  const section = isNotionSection(query.section) && query.section !== "documents" && query.section !== "questions" ? query.section : "lecture";
  if (notionId === "acte-union") return <ReferenceValidationView record={ACTE_UNION_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "economie-coloniale") return <ReferenceValidationView record={COLONIAL_ECONOMY_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "gouvernement-responsable") return <ReferenceValidationView record={RESPONSIBLE_GOVERNMENT_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "affaires-indiennes") return <ReferenceValidationView record={INDIAN_AFFAIRS_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "acte-de-l-amerique-du-nord-britannique") return <ReferenceValidationView record={BRITISH_NORTH_AMERICA_ACT_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "relations-federales-provinciales") return <ReferenceValidationView record={FEDERAL_PROVINCIAL_RELATIONS_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "politique-nationale") return <ReferenceValidationView record={NATIONAL_POLICY_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "migrations") return <ReferenceValidationView record={MIGRATIONS_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "presence-de-l-eglise-catholique") return <ReferenceValidationView record={CATHOLIC_CHURCH_PRESENCE_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "role-des-femmes") return <ReferenceValidationView record={WOMEN_ROLE_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "manifestations-socioculturelles") return <ReferenceValidationView record={SOCIOCULTURAL_MANIFESTATIONS_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === URBAN_AREAS_HISTORICAL_RECORD.knowledgeHeadingId) return <ReferenceValidationView record={URBAN_AREAS_HISTORICAL_RECORD} initialSection={section} />;
  if (notionId === "deuxieme-phase-d-industrialisation") return <ReferenceValidationView record={SECOND_INDUSTRIALIZATION_HISTORICAL_RECORD} initialSection={section} />;
  const canadaRecord = CANADA_1896_1945_HISTORICAL_RECORDS.find((record) => record.knowledgeHeadingId === notionId);
  if (canadaRecord) return <ReferenceValidationView record={canadaRecord} initialSection={section} />;
  const economicRecord = [INDUSTRIALIZATION_HISTORICAL_RECORD, FORESTRY_HISTORICAL_RECORD, AGRICULTURE_HISTORICAL_RECORD]
    .find((record) => record.knowledgeHeadingId === notionId);
  if (economicRecord) return <ReferenceValidationView record={economicRecord} initialSection={section} />;
  const notionLabel = heading?.officialLabel ?? notionId;
  return <main className="reference-admin">
    <header className="reference-admin__header"><div><p>Administration · Référentiel pédagogique</p><h1>{notionLabel}</h1><span>{period ? `${period.officialPeriodLabel} · ${period.officialSocialReality}` : "Notion historique"}</span></div><div className="reference-admin__header-actions"><Link href="/admin/pedagogical-reference">Toutes les périodes</Link><Link href="/teacher">Espace enseignant</Link></div></header>
    <NotionTabs notionId={notionId} activeSection={section} />
    <section className="review-section reference-empty"><p>Dossier de la notion</p><h2>{NOTION_SECTIONS.find(([id]) => id === section)?.[1]}</h2><span>Cette section est prête à recevoir le contenu pédagogique de la notion « {notionLabel} ».</span></section>
  </main>;
}
