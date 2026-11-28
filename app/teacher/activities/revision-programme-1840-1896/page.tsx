import Link from "next/link";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { PROGRAMME_REVISION_NOTIONS, PROGRAMME_REVISION_PAGES, PROGRAMME_REVISION_SOURCE } from "@/lib/programme-revision-1840-1896-content";
import { PROGRAMME_REVISION_BASE_PATH } from "@/lib/programme-revision-1840-1896";
import "@/app/components/programme-revision-workbook.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Révision du programme 1840-1896 · Enseignant | Socrato" };
export default async function ProgrammeRevisionTeacherPage() {
  await requireTeacherActor();
  const total = PROGRAMME_REVISION_PAGES.reduce((sum, page) => sum + page.bank.length, 0);
  return <main className="programme-review"><div className="pr-teacher-overview">
    <Link href="/teacher/activities/new">← Retour aux activités</Link>
    <p className="pr-eyebrow">RÉVISION · SECONDAIRE 4 · 1840-1896</p>
    <h1>La formation du régime fédéral canadien</h1>
    <p>Un nouveau cahier de 12 pages, construit à partir des 14 notions et des 52 précisions historiques du programme. Il comprend {total} espaces à compléter et des banques de mots clés propres à chaque page.</p>
    <p>La banque reste visible pendant le défilement. L’élève peut glisser un mot dans une case ou cliquer sur le mot puis sur la case. Les mots placés sont automatiquement cochés et barrés; ils redeviennent disponibles si la case est vidée. Les réponses sont sauvegardées et peuvent être vérifiées après chaque page.</p>
    <Link className="pr-primary" href={`${PROGRAMME_REVISION_BASE_PATH}/1`}>Ouvrir la nouvelle révision →</Link>
    <ol>{PROGRAMME_REVISION_PAGES.map(page => <li key={page.number}><Link href={`${PROGRAMME_REVISION_BASE_PATH}/${page.number}`}><span>{page.number.toString().padStart(2, "0")}</span><strong>{page.title}</strong></Link><small>{page.bank.length} espaces</small></li>)}</ol>
    <details className="pr-programme"><summary>Les {PROGRAMME_REVISION_NOTIONS.length} notions du programme</summary><ul>{PROGRAMME_REVISION_NOTIONS.map(notion => <li key={notion.id}>{notion.label} · {notion.precisions.length} précisions</li>)}</ul><a href={PROGRAMME_REVISION_SOURCE.url} target="_blank" rel="noreferrer">Consulter le programme officiel ↗</a></details>
  </div></main>;
}
