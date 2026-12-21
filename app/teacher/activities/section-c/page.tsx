import Link from "next/link";
import { notFound } from "next/navigation";
import { requireTeacherActor } from "@/lib/authentication/teacher-session";
import { getStoredTeacherStudentDetail } from "@/lib/server/teacher-groups";
import { LocalActivityCreatorProvider } from "@/lib/teacher-activity-creator";
import "../new/teacher-activity-creator.css";
import "./section-c.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "Partie C — 150 mots | Socrato" };

export default async function SectionCPage({ searchParams }: { searchParams: Promise<{ consolidationStudent?: string; consolidationGroup?: string }> }) {
  const teacher = await requireTeacherActor();
  const params = await searchParams;
  const hasTarget = Boolean(params.consolidationStudent || params.consolidationGroup);
  if (hasTarget && (!params.consolidationStudent || !params.consolidationGroup || !/^[a-z0-9-]{1,80}$/.test(params.consolidationStudent) || !/^[a-z0-9-]{1,80}$/.test(params.consolidationGroup))) notFound();
  const target = hasTarget ? await getStoredTeacherStudentDetail(teacher, params.consolidationGroup!, params.consolidationStudent!) : null;
  if (hasTarget && !target) notFound();
  const catalog = await new LocalActivityCreatorProvider().getCatalog();
  const questions = catalog.questions.filter(({ format, status }) => format === "development-150" && (status === "approved" || status === "ready-for-review"));
  const groups = catalog.notions.map((notion) => ({ ...notion, questions: questions.filter(({ knowledgeHeadingId }) => knowledgeHeadingId === notion.id) })).filter(({ questions }) => questions.length);
  return <main className="activity-creator section-c-bank" data-theme="dark">
    <aside className="creator-sidebar" aria-label="Navigation enseignante"><Link className="creator-brand" href="/teacher" aria-label="Socrato – Retour au tableau de bord" title="Retour au tableau de bord"><strong>SOCRATO</strong><small>Espace enseignant</small></Link><nav aria-label="Navigation principale"><Link href="/teacher/activities/new">Créer une activité</Link><Link href="/teacher#groupes">Groupes</Link>
        <Link href="/teacher/activities/new?mode=classroom">Mode classe <span aria-hidden="true">→</span></Link>
        <Link href="/teacher/anecdotes">Anecdotes historiques <span aria-hidden="true">→</span></Link></nav></aside>
    <section className="creator-workspace"><header className="creator-header"><Link className="creator-back" href="/teacher">← Retour à l’espace enseignant</Link><div className="creator-heading"><h1>Partie C — 150 mots</h1><p>{questions.length} questions à développement · Accompagnement ARP</p></div></header>
      {target ? <section className="personalized-assignment-banner" aria-label="Activité individuelle"><strong>Pour {target.displayLabel}</strong><span>La question choisie sera préparée pour cet élève uniquement.</span></section> : <p className="section-c-intro">Choisissez une question pour préparer une activité. Pour un seul élève, ouvrez cette section depuis sa fiche.</p>}
      {groups.map((group) => <section className="section-c-notion" key={group.id} aria-labelledby={`section-c-${group.id}`}><h2 id={`section-c-${group.id}`}>{group.title} <span>({group.questions.length})</span></h2><ul>{group.questions.map((question) => {
        const query = new URLSearchParams({ questionId: question.id });
        if (target) { query.set("consolidationStudent", target.id); query.set("consolidationGroup", target.groupId); }
        const preview = new URLSearchParams({ notion: question.knowledgeHeadingId, workType: "development", questionIds: question.id });
        return <li key={question.id}><h3>{question.prompt}</h3><div className="section-c-actions"><Link href={`/teacher/activities/new/student-preview?${preview}`} target="_blank" rel="noopener">Voir en mode élève</Link><Link className="section-c-choose" href={`/teacher/activities/new?${query}`}>{target ? "Choisir pour cet élève" : "Créer une activité avec cette question"} →</Link></div></li>;
      })}</ul></section>)}
    </section>
  </main>;
}
