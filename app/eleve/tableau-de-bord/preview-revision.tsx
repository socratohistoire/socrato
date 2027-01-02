import { RevisionExercise } from "@/app/components/history-revision/exercise";
import { exercisesFor } from "@/lib/history-revisions/bank";
import type { RevisionKey } from "@/lib/history-revisions/content/topics";

// L’aperçu utilise la même banque, sans enregistrer de progression élève.
export default function PreviewRevision({ codes, storageKey }: { codes: RevisionKey[]; storageKey: string }) {
  const revisions = exercisesFor(codes);
  return <RevisionExercise revisions={revisions} storageKey={storageKey} returnTo="#bilan" />;
}
