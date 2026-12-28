import { redirect, notFound } from "next/navigation";
import { studentId, loadPaper } from "@/lib/francais/store";
import { Atelier } from "@/app/francais/eleve/atelier";
import "@/app/francais/writing.css";
export default async function StudentPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const student = await studentId();
  if (!student) redirect("/eleve");
  const paper = await loadPaper(
    (await params).id,
    student,
    undefined,
    false,
    true,
  );
  if (!paper) notFound();
  return <Atelier paper={paper} />;
}
