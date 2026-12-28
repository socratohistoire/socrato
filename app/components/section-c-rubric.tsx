import type { SectionCScore } from "@/lib/pedagogical-session-engine/section-c-score";
import styles from "./section-c-rubric.module.css";

type Props = { labels: readonly string[]; score?: SectionCScore; initial?: number; previous?: SectionCScore };

function Mark({ value, before }: { value?: number; before?: number }) {
  const gain = value !== undefined && before !== undefined ? value - before : 0;
  return <td>
    <span className={value === 2 ? styles.full : value !== undefined ? styles.review : undefined}>
      {value ?? "–"}/2
    </span>
    {gain !== 0 && <small className={gain > 0 ? styles.full : styles.review}> {gain > 0 ? "+" : ""}{gain}</small>}
  </td>;
}

export function SectionCRubric({ labels, score, initial, previous }: Props) {
  const grid = (
    <table aria-label="Répartition des points par élément de réponse">
      <thead><tr><th scope="col">Élément</th><th scope="col">Idée</th><th scope="col">Appui par des faits</th><th scope="col">Total</th></tr></thead>
      <tbody>{labels.map((label,i) => {
        const axis = score?.axes[i];
        return <tr key={label}>
          <th scope="row">{i+1}. {label}</th>
          <Mark value={axis?.indication} before={previous?.axes[i]?.indication}/>
          <Mark value={axis?.appui} before={previous?.axes[i]?.appui}/>
          <td><b>{axis ? axis.indication + axis.appui : "–"}/4</b></td>
        </tr>;
      })}</tbody>
    </table>
  );
  const guide = (
    <div className={styles.guide}>
      <b>Rigueur de l’interprétation · 4 points par élément</b>
      <div><b>Indiquer l’idée</b> · 2 points pour une idée exacte, claire et complète, même dans tes mots. 1 si le sens est juste mais que l’idée est vague, incomplète ou comporte une imprécision. 0 si elle est absente ou fausse.</div>
      <div><b>Appui</b> · 2 points si les faits expliquent ton idée avec justesse. 1 si l’explication va dans le bon sens mais reste incomplète, imprécise ou en partie inexacte. 0 si les faits manquent ou n’expliquent pas ton idée.</div>
      <div>Si ton idée vaut 0, un fait juste et pertinent peut encore te rapporter 1 point. Les cases ARP t’aident à rédiger. Tu peux donner la raison avant l’affirmation si le lien est clair.</div>
    </div>
  );
  if (!score) return <details className={styles.rubric}><summary>Grille d’évaluation · 8 points</summary>{grid}{guide}</details>;
  return <section className={styles.rubric} aria-label="Grille d’évaluation formative" aria-live="polite" aria-atomic="true">
    <div className={styles.header}><b>Grille d’évaluation</b>
      {initial !== undefined && <span>Au départ {initial}/8</span>}
      <b className={styles.total}>{score.aVerifier ? "Estimation à vérifier" : "Note formative"} · {score.total}/8</b>
    </div>
    {grid}
    <details><summary>Comment sont accordés les points ?</summary>{guide}</details>
  </section>;
}
