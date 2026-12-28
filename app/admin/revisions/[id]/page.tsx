import { notFound } from "next/navigation";
import { revisionBank } from "@/lib/history-revisions/bank";
import { RevisionExercise } from "@/app/components/history-revision/exercise";

export default async function StudentPreview({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const ids = id.split("--");
  if (ids.length>3 || new Set(ids).size !== ids.length) notFound();
  const revisions = ids.map(key => revisionBank.find(entry => entry.id === key) ?? notFound());
  return <RevisionExercise key={id} revisions={revisions}/>;
}
