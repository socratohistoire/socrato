import { isThird, thirdLanguage } from "../../lib/francais/third";
import {
  criteria,
  expectations,
  names,
  type Genre,
  level,
  scales,
  type Review,
} from "../../lib/francais/model";
import { useState, type ReactNode } from "react";
export function Rubric({
  embedded,
  genre,
  review,
  edit,
  children,
  subtitle,
  focus,
}: {
  embedded?: boolean;
  genre: Genre;
  review: Review | null;
  edit?: (r: Review) => void;
  children?: ReactNode;
  subtitle: string;
  focus?: (i: number) => void;
}) {
  const [compact, set] = useState(false);
  const total = review?.scores.reduce((a, b) => a + b, 0);
  const complete =
    review && review.scores.every((s, i) => scales[i].includes(s));
  const moderation = edit ? review?.moderation : undefined;
  const a = moderation?.assessment;
  return (
    <section className="fw-grid">
      {!embedded && <header>
        <div>
          <h2>{edit ? "Grille de correction" : "Ma grille d’écriture"}</h2>
          <p>{names[genre]}</p>
          <small>{subtitle}</small>
        </div>
        <div
          className="fw-score"
          style={{
            background: `conic-gradient(#75e7da ${complete ? total : 0}%,#4264a5 0)`,
          }}
        >
          <div>
            {complete ? total : "–"}
            <small>/ 100</small>
          </div>
        </div>
        <button
          aria-label="Afficher ou réduire la grille"
          aria-expanded={!compact}
          onClick={() => set(!compact)}
        >
          {compact ? "+" : "−"}
        </button>
      </header>}
      {!compact && (
        <div className="fw-rows">
          {moderation && (
            <details className="fw-validation" open={moderation.alerts.length > 0}>
              <summary>{moderation.alerts.length ? "À valider par l’enseignant" : "Repères de correction"}</summary>
              {moderation.alerts.map(reason => <p key={reason}>{reason}</p>)}
              {a && <>
                <p>Consigne {a.task} · Développement {a.development} · Personnalisation {a.voice} · Efficacité {a.persuasion}</p>
                {a.excerpt && <q>{a.excerpt}</q>}
                <p>{a.observation}</p>
              </>}
            </details>
          )}
          {criteria.map(([name, long, , help], i) => {
            const guidance = expectations[genre][i] ?? (isThird(genre) ? thirdLanguage[i-2] : help);
            const score = review?.scores[i] ?? -1,
              grade = level(i, score);
            return (
              <section key={name} className={"fc" + i}>
                <div className="fw-criterion" title={long}>
                  <b>C{i + 1}</b>
                  <button onClick={() => focus?.(i)} disabled={!focus || (!!embedded && grade < 0)}>
                    {edit ? long : name}
                  </button>
                  {edit && review ? (
                    <select
                      aria-label={name}
                      value={score}
                      onChange={(e) =>
                        edit({
                          ...review,
                          scores: review.scores.map((n, j) =>
                            j === i ? +e.target.value : n,
                          ),
                        })
                      }
                    >
                      <option value="-1">–</option>
                      {scales[i].map((n) => (
                        <option key={n}>{n}</option>
                      ))}
                    </select>
                  ) : (
                    <strong>{grade < 0 ? "–" : score}</strong>
                  )}
                  <span>/ {scales[i][0]}</span>
                </div>
                {embedded && grade < 0 ? <p>Non évalué</p> : <div className="fw-levels">
                  {"ABCDE".split("").map((l, j) => (
                    <b key={l} className={j === grade ? "is-grade" : ""}>
                      {l}
                    </b>
                  ))}
                  <strong>
                    {
                      [
                        "Très bien",
                        "Bien",
                        "Satisfaisant",
                        "À améliorer",
                        "À retravailler",
                      ][grade]
                    }
                  </strong>
                </div>}
                {edit && review ? (
                  <textarea
                    aria-label={"Commentaire C" + (i + 1)}
                    placeholder={guidance}
                    value={review.notes[i]}
                    maxLength={1000}
                    onChange={(e) =>
                      edit({
                        ...review,
                        notes: review.notes.map((n, j) =>
                          j === i ? e.target.value : n,
                        ),
                      })
                    }
                  />
                ) : (
                  (!embedded || grade >= 0) && <p>{review?.notes[i] || guidance}</p>
                )}
              </section>
            );
          })}
          {(!embedded || review) && <div className="fw-focus">
            <b>✓　{edit ? "Priorité de révision" : "Ma priorité"}</b>
            {edit && review ? (
              <textarea
                aria-label="Priorité"
                value={review.priority}
                maxLength={1000}
                onChange={(e) => edit({ ...review, priority: e.target.value })}
              />
            ) : (
              <p>
                {review?.priority ||
                  (genre === "opinion"
                    ? "Vérifie comment tes arguments soutiennent ta position et peuvent convaincre ton destinataire."
                    : "Relis les consignes avant de réviser ton texte.")}
              </p>
            )}
          </div>}
        </div>
      )}
      {children && <footer>{children}</footer>}
    </section>
  );
}
