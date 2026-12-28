import { relationPoints, sectionBScore, type SectionBBatchDraft } from "@/lib/section-b-batch";
import type { SectionBTemplate } from "@/lib/section-b-validation";

const labels = { juste: "juste", incomplet: "partiellement juste", errone: "incorrect" };

export function SectionBScore({ template, draft }: { template: SectionBTemplate; draft: SectionBBatchDraft }) {
  const score = sectionBScore(template, draft);
  if (!score) return null;
  return <section className="partieb-score" aria-label="Grille formative" aria-live="polite" aria-atomic="true">
    <header><strong>Ma progression</strong><b>{score.total === null ? "En attente" : score.total + "/8"}</b></header>
    {score.initial !== null && <small>Premier essai · {score.initial}/8</small>}
    <dl>
      <dt>Objet de la description</dt><dd>{score.objectScore ?? "—"}/2</dd>
      {score.relations.map((relation, i) => <div key={i}>
        <dt>Mise en relation {i + 1}
          {relation && relation.points < 3 && <small>Élément central {labels[relation.central]} · {relation.details}/2 précisions justes</small>}
        </dt>
        <dd>{relation?.points ?? "—"}/3</dd>
      </div>)}
    </dl>
    <details>
      <summary>Comment sont calculés les points ?</summary>
      <p>L’objet vaut 2 points s’il est juste, 1 s’il est partiellement juste et 0 s’il est incorrect.</p>
      <p>Pour chaque mise en relation, compte seulement les précisions justes et complètes.</p>
      <table>
        <caption>Points selon le nombre de précisions justes</caption>
        <thead><tr><th scope="col">Élément central</th>{[0, 1, 2].map(n => <th scope="col" key={n}>{n}</th>)}</tr></thead>
        <tbody>{(["juste", "incomplet", "errone"] as const).map(level => <tr key={level}>
          <th scope="row">{labels[level]}</th>{([0, 1, 2] as const).map(n => <td key={n}>{relationPoints(level, n)}</td>)}
        </tr>)}</tbody>
      </table>
    </details>
  </section>;
}
