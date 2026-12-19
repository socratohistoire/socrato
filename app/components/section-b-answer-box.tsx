"use client";

import { explainCase } from "@/lib/section-b-guidance";
import { checkedReview, objectPoints } from "@/lib/section-b-batch";
import { sectionBExpectedAnswer, type SectionBTemplate } from "@/lib/section-b-validation";
import type { SectionBCorrection } from "@/lib/section-b-correction";
import { SectionBAnswerFeedback } from "./section-b-answer-feedback";
import { QuestionTextHighlighter } from "./question-text-highlighter";

export function SectionBAnswerBox({ inputId, fieldId, prompt, template, value, allAnswers, ready, submitted, correction, maxLength = 2000, highlightScope, onChange }: {
  inputId: string; fieldId: string; prompt: string; template: SectionBTemplate;
  value: string; allAnswers: Readonly<Record<string, string>>; ready: boolean;
  submitted: boolean; correction?: SectionBCorrection; maxLength?: number; highlightScope?: string;
  onChange: (value: string) => void;
}) {
  const checked = correction ?? { answer: value, retryUsed: false };
  const selfCheck = submitted && checked.selfCheck;
  const review = submitted ? checkedReview(template, fieldId, checked, allAnswers) : null;
  const revealed = Boolean(review && !review.correct && checked.retryUsed);
  const needsCorrection = Boolean(review && !review.correct && !checked.retryUsed);
  const locked = Boolean(selfCheck || (review && (review.correct || checked.retryUsed)));
  const changed = needsCorrection && value !== checked.answer;
  const feedbackId = `${inputId}-feedback`;
  return <div data-section-b-field={fieldId} className={`partieb-box${review?.correct ? " partieb-box--correct" : ""}${changed ? " partieb-box--editing" : ""}${needsCorrection ? " partieb-box--needs-correction" : ""}${revealed ? " partieb-box--answer-revealed" : ""}`}>
    <label htmlFor={inputId} onClick={event => { if ((event.target as HTMLElement).closest(".question-selectable-text")) event.preventDefault(); }}>{highlightScope ? <QuestionTextHighlighter text={prompt} storageKey={`${highlightScope}:highlights:field:${fieldId}:prompt`} /> : prompt}</label>
    <textarea id={inputId} rows={3} maxLength={maxLength} disabled={!ready} readOnly={locked} value={value}
      onChange={event => { if (!locked) onChange(event.target.value); }} placeholder="Ta réponse…"
      aria-invalid={review && !review.correct ? true : undefined} aria-describedby={submitted ? feedbackId : undefined} />
    {selfCheck ? <div id={feedbackId} className="partieb-model-answer">
      <strong>Autocorrection · Réponse possible</strong>
      <p>{sectionBExpectedAnswer(template, fieldId, allAnswers)}</p><p>{explainCase(template, fieldId, allAnswers)}</p>
    </div> : null}
    {review ? <div id={feedbackId}>
      <div aria-live="polite" aria-atomic="true">
        <SectionBAnswerFeedback key={`${checked.answer}:${checked.retryUsed}`} review={review} revealed={revealed} points={objectPoints(fieldId, review)} />
        {revealed ? <div className="partieb-model-answer"><strong>Socrato · Réponse possible</strong> <p>{sectionBExpectedAnswer(template, fieldId, allAnswers)}</p><p>{explainCase(template, fieldId, allAnswers)}</p></div> : null}
      </div>
    </div> : null}
  </div>;
}
