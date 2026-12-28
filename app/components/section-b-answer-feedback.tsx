import type { SectionBReview } from "@/lib/section-b-correction";

export function SectionBAnswerFeedback({ review, revealed = false, points = null }: { review: SectionBReview; revealed?: boolean; points?: number | null }) {
  const partial = review.verdict === "incomplet" && !review.elements.some(e => !e.correct && e.quote);
  const label = review.clarify ? "À préciser · essai conservé" : partial ? (revealed ? "Réponse incomplète" : "À compléter") : (revealed ? "Tentative terminée" : "À corriger");
  return <section className={`partieb-answer-feedback partieb-answer-feedback--${review.correct ? "correct" : "review"}`} aria-label="Correction de cette réponse">
    <ul className="partieb-element-reviews" aria-label="Éléments de ta réponse">
      {review.elements.map((element, index) => <li key={`${index}-${element.quote}`} className={`partieb-element-review partieb-element-review--${element.correct ? "correct" : "review"}`}>
        <p className="partieb-answer-status"><span className="partieb-answer-icon" aria-hidden="true">{element.correct ? <svg viewBox="0 0 24 24" focusable="false"><path d="m5 12 4 4 10-10" /></svg> : "!"}</span><strong>{element.correct ? (review.correct ? "Élément juste" : "À conserver") : label}
          {points !== null && index === review.elements.length - 1 ? " · " + points + "/2" : ""}
        </strong></p>
        {(review.elements.length > 1 || (!element.correct && review.verdict === "errone")) && element.quote ? <blockquote className="partieb-element-quote">{element.quote}</blockquote> : null}
        {element.message && !revealed ? <p>{element.message}</p> : null}
      </li>)}
    </ul>
  </section>;
}
