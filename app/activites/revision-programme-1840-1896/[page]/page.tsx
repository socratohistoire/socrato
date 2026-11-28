import { notFound } from "next/navigation";
import { ProgrammeRevisionWorkbook } from "@/app/components/programme-revision-workbook";
import { PROGRAMME_REVISION_PAGES } from "@/lib/programme-revision-1840-1896-content";
import { programmeRevisionPageNumber } from "@/lib/programme-revision-1840-1896";

export const metadata = { title: "Révision du programme 1840-1896 | Socrato" };
export default async function ProgrammeRevisionPage({ params }: { params: Promise<{ page: string }> }) {
  const { page } = await params;
  const number = programmeRevisionPageNumber(page);
  if (number === null) notFound();
  return <ProgrammeRevisionWorkbook key={number} page={PROGRAMME_REVISION_PAGES[number - 1]} />;
}
