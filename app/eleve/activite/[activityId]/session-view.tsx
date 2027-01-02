"use client";

import { HistoryProjection, useHistoryProjection } from "@/app/components/history-projection";
import { useHistoryBackup } from "@/app/components/history-backup";
import { SchemaScoreHelp, SchemaTotal, SectionCRubric } from "@/app/components/section-c-rubric";
import { sectionCPlanColumns, sectionCSchema, parseSectionCPlan, type SectionCPlan } from "@/lib/student-learning-session/section-c-writing-plan";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { getSectionBActivity } from "@/lib/section-b-activities";
import { usePathname } from "next/navigation";
import { DragEvent as ReactDragEvent, FormEvent, Fragment, useCallback, useEffect, useEffectEvent, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ThemeToggle } from "../../tableau-de-bord/theme-toggle";
import { StudentLogoutButton } from "../../logout-button";
import { saveConsolidationOutcomeToDatabase, saveStudentOutcomeToDatabase, saveStudentProgressToDatabase } from "../progress-actions";
import { createEncouragements } from "@/lib/pedagogical-session-engine/encouragement";
import { analyzeAuthorizedConsolidationCoachTurn, analyzeAuthorizedStudentResponse } from "../analysis-actions";
import { personalizeCompletedStudentSummary } from "../summary-actions";
import { analyzeTeacherTestResponse } from "@/app/teacher/api-test/actions";
import { dashboardGuidance } from "@/lib/student-dashboard/section-a-report";
import { createStudentProgressContract, restoreStudentProgress } from "@/lib/student-progress";
import { createConfiguredDataRepository } from "@/lib/data-repository";
import { createDemoPedagogicalDefinition, createPedagogicalFeedback, createPedagogicalSession, finalizePedagogicalSession, LocalDeterministicResponseAnalyzer, MAX_EXPLICIT_HINT_LEVEL, MAX_PEDAGOGICAL_ATTEMPTS, pedagogicalQuestionAttemptLimit, requestNextHint, skipQuestionAfterAnalysisUnavailable, submitStudentResponse, type PedagogicalSessionState, type ResponseAnalyzer } from "@/lib/pedagogical-session-engine";
import { getHistoricalPeriodLabel } from "@/lib/student-dashboard/historical-period";
import { getCurrentLearningQuestion, getInitialQuestionDocument, getLearningSessionHeading, getQuestionDocuments } from "@/lib/student-learning-session/presentation";
import type { LearningSessionDocument, LearningSessionMessage, LearningSessionQuestion, StudentLearningSessionData } from "@/lib/student-learning-session/types";
import { createResponseRevision, type ResponseRevision } from "@/lib/student-learning-session/response-revision";
import { SOCRATO_INITIAL_RESPONSE_PROMPT } from "@/lib/student-learning-session/initial-message";
import { schemaAppuiText, schemaReviewRoles, schemaReviewStatus, applyARPRevision, arpPartDisplayText, arpRelationMarkerSuggestion, ARP_ROLES, ARP_LABELS, ARP_STATUS_LABELS, type ARPReview, type ARPRole } from "@/lib/student-learning-session/arp-review";
import { sectionARetry } from "@/lib/student-learning-session/section-a-retries";
import { checkChoice, checkPlacements, unverifiableAnswer } from "@/lib/student-learning-session/closed-answer-check";
import { matchesCausalChainAnswer } from "@/lib/student-learning-session/causal-chain-answers";
import { OperationHelp } from "@/app/components/operation-help";
import { QuestionTextHighlighter } from "@/app/components/question-text-highlighter";
import { ZoomableDocumentImage } from "@/app/components/zoomable-document-image";
import { ClassroomDocuments, DocumentCard, DocumentExpandIcon } from "@/app/components/document-card";
import { DocumentDossier } from "@/app/components/document-dossier";
import dossierStyles from "@/app/components/document-dossier.module.css";
import { SectionCEditor } from "@/app/components/section-c-editor";
import { MarkerBulb, SectionCWritingPlan } from "@/app/components/section-c-writing-plan";
import { sectionCOpeningMessage } from "@/lib/student-learning-session/section-c-writing-plan";
import { HistoricalComparisonChart } from "@/app/components/historical-comparison-chart";
import { sectionARubric, changeWithTimeReference, type RubricColumn } from "@/lib/student-learning-session/section-a-rubrics";
import { largestReadingSize } from "@/lib/student-learning-session/document-reading";
import { anchoredDocumentScroll, bindDocumentTrackpadZoom, clampDocumentImageZoom } from "@/lib/student-learning-session/document-image-zoom";

const PreviewDashboard = dynamic(() => import("../../tableau-de-bord/preview-dashboard"), {
  loading: () => <p role="status">Ouverture du bilan…</p>,
});

// Le serveur interrompt son analyse avant cette limite; l’élève récupère ainsi
// toujours sa réponse et peut réessayer sans perdre une tentative.
const RESPONSE_ANALYSIS_TIMEOUT_MS = 45_000;
const REFERENCE_CORRECTION_OPENING = "Mode corrigé de référence\nJe ne peux pas analyser personnellement tes réponses pour le moment. Réponds tout de même à chaque question : après ta tentative, je t’afficherai le corrigé de référence pour que tu puisses comparer ton travail.";

async function withResponseAnalysisTimeout<T>(operation: Promise<T>) {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => reject(new Error("Socrato met trop de temps à répondre. Ta réponse a été conservée; tu peux réessayer.")), RESPONSE_ANALYSIS_TIMEOUT_MS);
  });
  try {
    return await Promise.race([operation, timeout]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

function revealNewestConversationMessage(region: HTMLDivElement, message: HTMLElement, keepAnswer = false) {
  const regionTop = region.getBoundingClientRect().top;
  const bounds = message.getBoundingClientRect();
  const previous = message.previousElementSibling;
  const answer = keepAnswer && previous?.classList.contains("message-student")
    ? previous.getBoundingClientRect() : null;
  const showBoth = answer && bounds.bottom - answer.top + 4 <= region.clientHeight;
  const targetTop = Math.max(0, region.scrollTop + (showBoth ? answer.top : bounds.top) - regionTop - (keepAnswer ? 2 : 16));
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  region.scrollTo({ top: targetTop, behavior: reducedMotion ? "auto" : "smooth" });
}

function consolidationOpeningMessage(label: string, advice: string) {
  const definition = label === "Comparer avec méthode"
    ? "Comparer consiste à examiner deux éléments avec un même critère, puis à nommer précisément leur différence ou leur similitude."
    : label === "Dégager des différences et des similitudes"
      ? "Dégager des différences et des similitudes consiste à comparer deux éléments avec un même critère, puis à nommer précisément ce qui les oppose ou les rapproche."
    : label === "Construire une chaîne causale"
      ? "Établir un lien de causalité consiste à expliquer comment un premier fait entraîne ou favorise le suivant."
      : label === "Établir des liens de causalité"
        ? "Établir des liens de causalité consiste à nommer une cause, à expliquer le mécanisme qui relie les faits, puis à formuler la conséquence qui en découle."
      : label === "Déterminer des causes et des conséquences"
        ? "Déterminer des causes et des conséquences consiste à distinguer ce qui explique une réalité historique de ce qui en découle."
        : label === "Déterminer des changements et des continuités"
          ? "Déterminer un changement ou une continuité consiste à comparer deux moments avec un même aspect et un repère de temps précis."
          : label === "Mettre en relation des faits"
            ? "Mettre en relation des faits consiste à associer chaque fait à la manifestation ou à la description qui lui correspond grâce à un indice distinctif."
      : label === "Associer chaque date à son événement"
        ? "Situer dans le temps consiste à associer chaque événement à un repère exact et à vérifier leur ordre chronologique."
        : label === "Situer dans le temps et dans l’espace"
          ? "Situer dans le temps et dans l’espace consiste à ordonner ou localiser les faits avec des repères temporels ou géographiques exacts."
        : label === "Établir des faits"
          ? "Établir des faits consiste à sélectionner un fait historique exact et pertinent qui répond directement à la question."
          : "L’opération intellectuelle demande d’organiser des faits historiques et d’expliquer clairement la relation attendue par la consigne.";
  return `Nous allons consolider l’opération « ${label} ». ${definition} Dans l’activité précédente, cette démarche a nécessité plusieurs essais. Voici le processus à appliquer : 1) repère l’action demandée; 2) relève les faits pertinents; 3) organise-les selon la relation attendue; 4) formule cette relation clairement; 5) vérifie que ta réponse réalise bien l’opération. Pour cette première pratique guidée : ${advice}`;
}

function defaultConsolidationAdvice(label: string, prompt: string) {
  if (label === "Établir des faits" && /nomme\s+deux|deux\s+(?:raisons|faits|éléments)/iu.test(prompt)) {
    return "Dans cette question, tu dois nommer deux raisons distinctes. Commence par repérer le verbe « nomme » et le nombre « deux ». Cherche ensuite deux faits historiques différents qui répondent directement à la consigne. Avant d’envoyer ta réponse, vérifie que tu as bien formulé deux raisons, et non une seule raison expliquée de deux façons.";
  }
  if (label === "Établir des faits") {
    return "Repère le verbe de la consigne et tous les éléments demandés. Sélectionne ensuite des faits historiques exacts et distincts, puis vérifie un à un qu’ils répondent directement à la question.";
  }
  return "Lis d’abord toute la consigne, repère l’action demandée et les éléments à traiter, puis organise les faits nécessaires avant de rédiger. Vérifie enfin que chaque partie de ta réponse accomplit bien l’opération intellectuelle annoncée.";
}

function consolidationCoachOpening(label: string, prompt: string) {
  const startsWithInterrogative = /^\s*(?:quel|quelle|quels|quelles)\b/iu.test(prompt);
  const firstQuestion = startsWithInterrogative
    ? "qu’est-ce que la question te demande de trouver ou d’identifier?"
    : "quel est son verbe d’action?";
  return `Nous allons travailler l’opération « ${label} » étape par étape. Lis bien la question : ${firstQuestion}`;
}

function consolidationCoachLabel(question: LearningSessionQuestion | undefined, fallback: string) {
  return question?.intellectualOperations.find(({ id }) => id === question.primaryOperationId)?.label ?? fallback;
}

function correctAnswerCount(count: number, total: number, past = false) {
  if (count === 0) return past ? `Aucune réponse sur ${total} n’était correcte.` : `Aucune réponse n’est correcte sur ${total}.`;
  if (count === 1) return past ? `Une réponse sur ${total} était correcte.` : `Une réponse est correcte sur ${total}.`;
  return past ? `${count} réponses sur ${total} étaient correctes.` : `${count} réponses sont correctes sur ${total}.`;
}

function AnalysisWaiting({ label }: { label: string }) {
  return <p className="analysis-waiting-message analysis-waiting-animated" role="status"><span className="analysis-waiting-spinner" aria-hidden="true" /><span>{label}<span className="analysis-waiting-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></span></p>;
}

function ARPStatusIcon({ success }: { success: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = ref.current;
    if (!element || !success) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect(); }
    }, { threshold: 0.5 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [success]);
  return <span ref={ref} className={`arp-status-icon arp-status-icon--${success ? "success" : "error"}${success && visible ? " arp-status-icon--celebrate" : ""}`} aria-hidden="true">{success ? <svg viewBox="0 0 24 24" focusable="false"><path d="m5 12 4 4 10-10" /></svg> : "!"}</span>;
}

type ARPRevisionResult = { success: boolean; feedback: string; allSucceeded: boolean };

function ARPTextReview({ review, plan, editable, busy, pausedParts, onStartWriting, onDraft, onRevise }: { plan?: ReturnType<typeof sectionCSchema>; onDraft: (text: string) => void; review: ARPReview; editable: boolean; busy: boolean; pausedParts: string[]; onStartWriting: (index: number, role: ARPRole) => void; onRevise: (elementIndex: number, role: ARPRole, value: string) => Promise<ARPRevisionResult | null> }) {
  const projection = useHistoryProjection();
  const [editing, setEditing] = useState<{ index: number; role: ARPRole } | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"review" | "analyzing" | "feedback">("review");
  const [feedback, setFeedback] = useState<ARPRevisionResult | null>(null);
  const [showCards, setShowCards] = useState(true);
  const [showFinal, setShowFinal] = useState(false);
  const feedbackRef = useRef<HTMLElement>(null);
  const allComplete = review.elements.length === 2 && review.elements.every((element) => element.coherence.status === "sound" && ARP_ROLES.every((role) => element[role].status === "present"));
  const congratulations = plan ? "Bravo ! Tu as bien expliqué les deux éléments à l’aide de faits." : "Bravo ! 🎉 Tu as bien ciblé les affirmations, les raisons et les preuves nécessaires pour répondre à la question.";
  useEffect(() => {
    if (phase !== "feedback") return;
    const frame = window.requestAnimationFrame(() => feedbackRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
    const reveal = window.setTimeout(() => {
      setShowCards(true);
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => feedbackRef.current?.scrollIntoView({ block: "start", behavior: "instant" })));
    }, 650);
    return () => { window.cancelAnimationFrame(frame); window.clearTimeout(reveal); };
  }, [phase, feedback]);
  const openEditor = (index: number, role: ARPRole) => {
    setEditing({ index, role }); setDraft(arpPartDisplayText(review, index, role)); setError("");
  };
  const sendRevision = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editing || busy || !draft.trim()) return;
    setError("");
    setPhase("analyzing");
    setShowCards(false);
    try {
      const result = await onRevise(editing.index, editing.role, draft);
      if (result) {
        setFeedback(result);
        setEditing(null);
        setDraft("");
        setPhase("feedback");
      } else {
        setError("Socrato n’a pas pu vérifier cet élément. Ta correction est conservée; réessaie.");
        setPhase(feedback ? "feedback" : "review");
        setShowCards(true);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Ta correction est conservée; réessaie.");
      setPhase(feedback ? "feedback" : "review");
      setShowCards(true);
    }
  };
  const score = !plan && review.score && <SectionCRubric labels={review.elements.map(e => e.label)} score={review.score} initial={review.initial} previous={review.previous} />;
  return <section ref={feedbackRef} className="arp-text-review arp-correction-review" aria-label={plan ? "Accompagnement du plan" : "Accompagnement ARP"}>
    {plan && review.score && <SchemaTotal score={review.score} initial={review.initial} />}
    {projection && score ? <details className="hp-rubric"><summary>Grille d’évaluation · 8 points</summary>{score}</details> : score}
    {phase === "review" && !allComplete && <div className="arp-wide-feedback arp-wide-feedback--review" role="status"><strong>Socrato</strong><p>{!plan && review.score?.total === 8 ? "Tes faits expliquent bien tes deux idées. Pour terminer l’exercice, précise les éléments ARP signalés." : "Reprends les cases marquées d’un point d’exclamation. Tu peux les corriger une à la fois."}</p></div>}
    {phase === "analyzing" ? <div className="arp-analysis-stage" role="status"><strong>Socrato</strong><AnalysisWaiting label="Je vérifie ta correction" /></div> : null}
    {phase === "feedback" && feedback ? <div className={`arp-wide-feedback arp-wide-feedback--${feedback.allSucceeded || feedback.success ? "success" : "review"}`} role="status"><strong>Socrato</strong><p>{feedback.allSucceeded ? congratulations : feedback.success ? `${feedback.feedback} Passe à la prochaine case marquée d’un point d’exclamation.` : `Pas encore. ${feedback.feedback}`}</p></div> : null}
    {phase === "review" && allComplete ? <div className="arp-wide-feedback arp-wide-feedback--success" role="status"><strong>Socrato</strong><p>{congratulations}</p></div> : null}
    {phase !== "analyzing" && allComplete ? <div className="arp-final"><button type="button" className="arp-edit-button" aria-expanded={showFinal} onClick={() => setShowFinal(!showFinal)}>{showFinal ? "Masquer mon texte" : "Voir mon texte amélioré"}</button>{showFinal ? <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.65 }}>{review.sourceText}</p> : null}</div> : null}
    {phase !== "analyzing" && showCards ? <div key={feedback ? `${review.sourceText}-${feedback.success}` : "initial"} data-schema={plan ? "true" : undefined} className={`arp-checks${feedback ? " arp-checks--reappear" : ""}`}>
      <p className="arp-status-legend"><span className="arp-legend-success">✓ Repéré et juste</span><span>·</span><span className="arp-legend-error">! Manquant ou à corriger</span></p>
      {review.elements.map((element, index) => <div key={index} className="arp-element-check">
        <h5><span className="arp-element-number">{index + 1}</span> {plan?.elements[index] ?? element.label}</h5>
        <ul>{(plan ? schemaReviewRoles(element) : ARP_ROLES).map((role) => {
          const part = element[role];
          const linkIssue = element.coherence.status !== "sound" && role === "reason" && ARP_ROLES.every((key) => element[key].status === "present");
          const needsWork = part.status !== "present" || linkIssue;
          const isEditing = editable && editing?.index === index && editing.role === role;
          const markerSuggestion = needsWork ? arpRelationMarkerSuggestion(review, index, role) : null;
          const criterion = plan ? (role === "affirmation" ? "indication" : "appui") : undefined;
          const label = plan ? (criterion === "indication" ? "Idée" : "Appui par des faits") : ARP_LABELS[role];
          const excerpt = plan && role !== "affirmation" ? schemaAppuiText(review, index) : arpPartDisplayText(review, index, role);
          return <li key={role} data-schema-part={criterion} className={`arp-check arp-${role} arp-check--${needsWork ? "needs-work" : "present"}${needsWork && !pausedParts.includes(`${index}:${role}`) ? " arp-check--echo" : ""}`}>
            <div className="arp-card-status">
              <ARPStatusIcon key={`${part.quote}-${needsWork}`} success={!needsWork} />
              <span>{label} : {linkIssue ? "lien à revoir" : plan ? schemaReviewStatus(role, part.status) : ARP_STATUS_LABELS[part.status]}</span>
              {plan && criterion && review.score?.axes[index] && (
                <SchemaScoreHelp axis={review.score.axes[index]} criterion={criterion} element={plan.elements[index]}
                  previous={review.previous?.axes[index]} uncertain={review.score.aVerifier} />
              )}
            </div>
            {editable && needsWork ? <button type="button" className="arp-edit-button" disabled={busy} aria-expanded={isEditing} aria-controls={`arp-edit-${index}-${role}`} onClick={() => { if (isEditing) document.getElementById(`arp-edit-${index}-${role}`)?.focus(); else openEditor(index, role); }}>Modifier ma réponse</button> : null}
            {isEditing ? <form className="arp-card-editor" onSubmit={sendRevision}>
              <label htmlFor={`arp-edit-${index}-${role}`}>{plan && criterion === "appui" && part.status !== "missing"
                ? "Corrige seulement le passage indiqué dans ton appui."
                : <>{part.status === "missing" ? "Ajoute" : "Modifie"} seulement {plan ? role === "affirmation" ? "ton idée" : role === "reason" ? "ton explication" : "ton fait" : role === "affirmation" ? "ton affirmation" : role === "reason" ? "ta raison" : "ta preuve"}</>}</label>
              <textarea id={`arp-edit-${index}-${role}`} aria-label={`${plan?.elements[index] ?? element.label} — ${label} — ma correction`} autoFocus rows={4} maxLength={2000} value={draft} onChange={(event) => { const value = event.target.value;
                setDraft(value); onStartWriting(index, role);
                try { onDraft(applyARPRevision(review, index, role, value)); }
                catch { onDraft(value.trim() ? review.sourceText + "\n" + value : review.sourceText); } }} disabled={busy} />
              {error ? <p role="alert">{error}</p> : null}
              <div className="arp-editor-actions"><button type="submit" disabled={busy || !draft.trim()}>{busy ? "Vérification…" : "Envoyer cet élément"}</button><button type="button" disabled={busy} onClick={() => { setEditing(null); onDraft(review.sourceText); }}>Annuler</button></div>
            </form> : excerpt ? <blockquote className="arp-card-answer"><span>Ta réponse</span>{excerpt}</blockquote> : <p className="arp-card-answer arp-card-answer--empty">{part.status === "present" ? "Élément validé dans ta réponse précédente." : "Aucun élément ajouté pour le moment."}</p>}
            {needsWork && <aside className="arp-card-guidance" aria-label="Indice de Socrato">
              <strong><MarkerBulb /> Indice de Socrato</strong>
              <p>{linkIssue ? element.coherence.comment : part.comment}</p>
              {markerSuggestion && <div className="arp-marker-suggestion">
                <span>{markerSuggestion.label} <small>· facultatif</small></span>
                <ul aria-label="Marqueurs de relation">{markerSuggestion.examples.map(example => <li key={example}>{example}</li>)}</ul>
              </div>}
            </aside>}
          </li>;
        })}</ul>
      </div>)}
    </div> : null}
  </section>;
}

function ResponseRevisionContent({ revision }: { revision: ResponseRevision }) {
  const { sourceText, start, end } = revision;
  return <section className="response-revision" aria-label="Ton texte avec le passage à revoir">
    <h4>{revision.fromEarlierAnswer ? "Dans ta réponse précédente" : "Ton texte — passage à revoir"}</h4>
    <blockquote>{sourceText.slice(0, start)}<u className="response-revision__passage">{sourceText.slice(start, end)}</u>{sourceText.slice(end)}</blockquote>
  </section>;
}

function ConversationMessageContent({ content, revision }: { content: string; revision?: ResponseRevision }) {
  return <div className="message-content">{content.split(/\n{2,}/).filter(Boolean).map((part, index) => {
    const [firstLine, ...rest] = part.split("\n");
    return <Fragment key={`${index}-${firstLine}`}><p>{rest.length > 0 ? <><strong>{firstLine}</strong>{rest.map((line, lineIndex) => <span key={lineIndex} className={content.startsWith("Repérage ARP") ? (/^A — Affirmation/.test(line) ? "arp-feedback arp-affirmation" : /^R — Raison/.test(line) ? "arp-feedback arp-reason" : /^P — Preuve/.test(line) ? "arp-feedback arp-evidence" : "arp-feedback") : undefined}>{line}{!content.startsWith("Repérage ARP") ? " " : null}</span>)}</> : firstLine}</p>{revision && index === (content.startsWith("Repérage ARP") ? content.split(/\n{2,}/).filter(Boolean).length - 1 : 0) ? <ResponseRevisionContent revision={revision} /> : null}</Fragment>;
  })}</div>;
}

function referenceCorrectionMessage(question: LearningSessionQuestion) {
  const expectedAnswer = question.evaluationGuide?.expectedAnswer ?? question.answerExplanation ?? "Relis les documents et relève les éléments qui répondent directement à la consigne.";
  return `Réponse essentielle attendue\n${expectedAnswer}\n\nÀ comparer avec ta réponse\nVérifie si tu as présenté l’idée principale et réalisé l’opération intellectuelle demandée. Les précisions supplémentaires ne sont pas obligatoires.\n\nImportant\nJe n’ai pas évalué personnellement ta formulation, car le service d’analyse est indisponible. Cette réponse essentielle te sert à faire ta propre comparaison.`;
}

const SectionBSession = dynamic(() => import("@/app/components/section-b-session"));

export function StudentLearningSessionView(props: Parameters<typeof QuestionSession>[0]) {
  if (!props.classroomMode || !props.data.questions.length) return <QuestionSession {...props} />;
  return <HistoryProjection data={props.data}>
    {single => <QuestionSession {...props} data={single} persistProgress={false} previewNavigation={false} />}
  </HistoryProjection>;
}

function QuestionSession({ data, previewNavigation = false, teacherPreview = false, classroomMode = false, persistProgress = true, teacherApiTest = false, forceReferenceCorrection = false, teacherPreviewExitHref = "/teacher/activities/new" }: { data: StudentLearningSessionData; previewNavigation?: boolean; teacherPreview?: boolean; classroomMode?: boolean; persistProgress?: boolean; teacherApiTest?: boolean; forceReferenceCorrection?: boolean; teacherPreviewExitHref?: string }) {
  const projection = useHistoryProjection();
  const [interactiveEnhancementsReady, setInteractiveEnhancementsReady] = useState(false);
  useEffect(() => setInteractiveEnhancementsReady(true), []);
  const engineDefinition = useMemo(() => createDemoPedagogicalDefinition(data), [data]);
  const initialEngineState = useMemo(() => restoreStudentProgress(createPedagogicalSession(engineDefinition), data.progress), [data.progress, engineDefinition]);
  const teacherAnalysisErrorRef = useRef("");
  const analysisFallbackRef = useRef(false);
  const analyzer = useMemo<ResponseAnalyzer>(() => teacherApiTest || teacherPreview ? {
    async analyze(response) {
      teacherAnalysisErrorRef.current = "";
      const result = await analyzeTeacherTestResponse({
        notionId: data.questions.find(q => q.id === response.questionId)?.individualContext?.notionId ?? data.notionId,
        questionId: response.questionId,
        attemptNumber: response.attemptNumber,
        content: response.content,
        priorTurn: response.priorTurn,
      });
      if (!result.ok) {
        teacherAnalysisErrorRef.current = result.error;
        throw new Error(result.error);
      }
      analysisFallbackRef.current = result.usedFallback;
      return result.analysis;
    },
  } : data.source === "server" ? {
    async analyze(response) {
      const result = await analyzeAuthorizedStudentResponse({
        activityId: data.consolidationContext?.parentActivityId ?? response.activityId,
        questionId: response.questionId,
        attemptNumber: response.attemptNumber,
        hintLevel: response.hintLevel,
        content: response.content,
        priorTurn: response.priorTurn,
      });
      if (!result.ok) throw new Error(result.error);
      analysisFallbackRef.current = result.usedFallback;
      return result.analysis;
    },
  } : process.env.NODE_ENV === "production" ? {
    async analyze() {
      throw new Error("L’analyse locale de démonstration n’est pas disponible en production.");
    },
  } : new LocalDeterministicResponseAnalyzer(), [data.consolidationContext?.parentActivityId, data.notionId, data.questions, data.source, teacherApiTest, teacherPreview]);
  const [engineState, setEngineState] = useState(initialEngineState);
  const [progressReady, setProgressReady] = useState(!persistProgress || data.source === "server");
  const [persistenceMessage, setPersistenceMessage] = useState("");
  const [analysisUnavailable, setAnalysisUnavailable] = useState(false);
  const [referenceCorrectionMode, setReferenceCorrectionMode] = useState(forceReferenceCorrection);
  const activeData = { ...data, currentQuestionIndex: engineState.currentQuestionIndex };
  const question = getCurrentLearningQuestion(activeData);
  const questionDocuments = useMemo(() => getQuestionDocuments({ ...data, currentQuestionIndex: engineState.currentQuestionIndex }), [data, engineState.currentQuestionIndex]);
  const isConscriptionQuestion = question?.id === "question:premiere-guerre-mondiale:consequence-conscription-emeutes-quebec";
  const isInteractiveTimeline = question?.type === "interactive_timeline";
  const isInteractiveAssociation = question?.type === "interactive_association";
  const isInteractiveCausalChain = question?.type === "interactive_causal_chain";
  const isInteractive = isInteractiveAssociation || isInteractiveCausalChain || isInteractiveTimeline;
  const isMultipleChoice = question?.type === "multiple_choice";
  const isDevelopment = question?.format === "development-150";
  const schemaPlan = isDevelopment && data.sectionCMethod === "schema" ? sectionCSchema(question.id) : undefined;
  const schema = question && getSectionBActivity(question.id);
  const canExpandConversation = classroomMode && !isInteractive && !isMultipleChoice && !schema && !isDevelopment;
  const conversationEnlarged = canExpandConversation && !!projection?.wide;
  const expandButtonRef = useRef<HTMLButtonElement>(null);
  const setWide = projection?.setWide;
  useEffect(() => {
    if (!conversationEnlarged) return;
    function reduce(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || document.querySelector("dialog[open]")) return;
      setWide?.(false);
      expandButtonRef.current?.focus({ preventScroll: true });
    }
    window.addEventListener("keydown", reduce);
    return () => window.removeEventListener("keydown", reduce);
  }, [conversationEnlarged, setWide]);

  const [timelineCompleted, setTimelineCompleted] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [expandedChoice, setExpandedChoice] = useState<string | null>(null);
  const [choiceFeedback, setChoiceFeedback] = useState<string | null>(null);
  const [pendingNextState, setPendingNextState] = useState<PedagogicalSessionState | null>(null);
  const [finalFeedbackDelivered, setFinalFeedbackDelivered] = useState(() => Boolean(initialEngineState.summary));
  const completedQuestions = engineState.questionStates.filter(({ status }) => status === "completed").length;
  const progressCompletedQuestions = Math.min(data.questions.length, Math.max(completedQuestions, engineState.currentQuestionIndex + (timelineCompleted ? 1 : 0)));
  const progress = {
    current: Math.min(engineState.currentQuestionIndex + 1, data.questions.length),
    total: data.questions.length,
    percent: Math.round((progressCompletedQuestions / data.questions.length) * 100),
  };
  const completionReady = (classroomMode || !isDevelopment) && Boolean(engineState.summary && finalFeedbackDelivered);
  // Une consolidation élève peut aussi désactiver la sauvegarde de progression.
  const pathname = usePathname();
  const temporaryDashboard = !classroomMode && !persistProgress && (teacherPreview || teacherApiTest || pathname.startsWith("/preview/"));
  const [showPreview, setShowPreview] = useState<boolean | "revision">(false);
  useEffect(() => {
    if (!temporaryDashboard || !completionReady) return;
    function followHistory() { setShowPreview(window.location.hash === "#bilan-revision" ? "revision" : window.location.hash === "#bilan"); }
    window.addEventListener("hashchange", followHistory);
    return () => window.removeEventListener("hashchange", followHistory);
  }, [temporaryDashboard, completionReady]);
  function openPreview() {
    window.location.hash = "bilan";
    setShowPreview(true);
  }
  const previewOpen = temporaryDashboard && completionReady && showPreview;
  const completionHref = `${data.dashboardHref.replace(/#.*$/, "")}${data.dashboardHref.includes("?") ? "&" : "?"}reveal=bilan#bilan`;
  const heading = getLearningSessionHeading(question?.individualContext ? { ...data, notionTitle: question.individualContext.title } : data);
  const isSectionA = !isDevelopment && !schema;
  const isWrittenSectionA = isSectionA && (question?.type === "question_with_documents" || question?.type === "question_without_documents");
  const duplicateNotion = isSectionA && heading.contextualNotion &&
    heading.primaryTitle.trim().replace(/^(?:la |le |les |l[’'])/iu, "").localeCompare(
      heading.contextualNotion.trim().replace(/^(?:la |le |les |l[’'])/iu, ""), "fr-CA", { sensitivity: "base" }) === 0;
  const primaryOperation = question?.intellectualOperations.find(({ id }) => id === question.primaryOperationId);
  const initialDocumentId = getInitialQuestionDocument(activeData)?.id ?? null;
  const [arpWriting, setArpWriting] = useState<{ sourceText: string; parts: string[] } | null>(null);
  const [messages, setMessages] = useState<LearningSessionMessage[]>(() => {
    const index = initialEngineState.currentQuestionIndex;
    const initial = forceReferenceCorrection
      ? [{ id: `socrato-reference-correction-${index}`, author: "socrato" as const, content: REFERENCE_CORRECTION_OPENING }]
      : !isDevelopment && data.consolidationStrategyLabel
      ? [{ id: "socrato-consolidation-strategy", author: "socrato" as const, content: consolidationCoachOpening(consolidationCoachLabel(data.questions[index], data.consolidationStrategyLabel), data.questions[index]?.prompt ?? "") }]
      : data.questions[index]?.initialMessages ?? [];
    const runtime = initialEngineState.questionStates[index];
    const definition = engineDefinition.questions[index];
    if (!runtime?.lastAnalysis || !definition) return initial;
    const feedback = createPedagogicalFeedback(runtime.lastAnalysis, definition, runtime.nonExploitableCount);
    return [
      ...initial,
      { id: `student-restored-${runtime.questionId}`, author: "student", content: "Ta réponse précédente a été enregistrée." },
      { id: `socrato-restored-${runtime.questionId}`, author: "socrato", content: feedback.studentFacingText },
    ];
  });
  const [consolidationCoachStep, setConsolidationCoachStep] = useState<number | null>(!isDevelopment && data.consolidationStrategyLabel ? 0 : null);
  const rubric = isSectionA && question ? sectionARubric(question.id) : undefined;
  const hasWrittenRubric = !!rubric && !isInteractive && !isMultipleChoice;
  const hasWrittenAnswer = hasWrittenRubric && messages.some(message => message.author === "student");
  const evaluation = rubric && <SectionARubric key={`rubric-${question.id}`} columns={rubric}
    answered={hasWrittenAnswer} startClosed={classroomMode || !hasWrittenRubric} />;
  const [response, setResponse] = useState("");
  const [currentHint, setCurrentHint] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const activeQuestionState = engineState.questionStates[engineState.currentQuestionIndex];
  const [savedPlan, setSavedPlan] = useState<{ key: string; plan: SectionCPlan } | null>(null);
  const planKey = `socrato:section-c-plan:${data.id}:${data.activityId}:${question?.id}${schemaPlan ? ":schema" : ""}`;
  const assignedWriting = data.draftPupil && question && !schema && !isInteractive && !isMultipleChoice && !teacherPreview && !teacherApiTest && !classroomMode
    && data.source === "server" && persistProgress && engineState.status !== "completed" && !pendingNextState && activeQuestionState.status !== "completed";
  const backup = useHistoryBackup(assignedWriting ? {
    activity: data.activityId, question: question.id, pupil: data.draftPupil!,
  } : null, () => {
    if (isDevelopment) {
      try { return parseSectionCPlan(sessionStorage.getItem(planKey)); } catch { /* Optional legacy notes. */ }
    }
    return parseSectionCPlan(null);
  }, fields => {
    setResponse(fields.response ?? "");
    setSavedPlan({ key: planKey, plan: parseSectionCPlan(JSON.stringify(fields)) });
  }, submitting, { completed: activeQuestionState.status === "completed" });
  const planBackup = isDevelopment && (assignedWriting || savedPlan?.key === planKey) ? {
    plan: savedPlan?.key === planKey ? savedPlan.plan : parseSectionCPlan(null),
    disabled: !assignedWriting || backup.blocked || submitting,
    change(plan: SectionCPlan) {
      setSavedPlan({ key: planKey, plan });
      backup.update(plan);
    },
  } : undefined;
  const activeQuestionDefinition = engineDefinition.questions[engineState.currentQuestionIndex];
  const activeAttemptLimit = activeQuestionDefinition ? pedagogicalQuestionAttemptLimit(activeQuestionDefinition) : MAX_PEDAGOGICAL_ATTEMPTS;
  const maximumHelpReceived = activeQuestionState.hintLevel >= MAX_EXPLICIT_HINT_LEVEL;
  const responseInputRef = useRef<HTMLTextAreaElement>(null);
  const [encourage] = useState(createEncouragements);
  const submissionLockRef = useRef(false);
  const pendingSubmissionRef = useRef<{ id: string; questionId: string; questionIndex: number; content: string } | null>(null);
  const restoreResponseFocusRef = useRef(false);
  const conversationRef = useRef<HTMLElement>(null);
  const writingWorkspace = isDevelopment && !classroomMode;
  useEffect(() => {
    if (!isDevelopment || !submitting) return;
    const frame = window.requestAnimationFrame(() => conversationRef.current?.scrollIntoView({ behavior: "auto", block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [isDevelopment, submitting]);
  const messagesRegionRef = useRef<HTMLDivElement>(null);
  const newestMessageRef = useRef<HTMLElement>(null);
  const choiceFeedbackRef = useRef<HTMLElement>(null);
  const renderedMessageCountRef = useRef(messages.length);
  const sessionRootRef = useRef<HTMLElement>(null);
  const sessionHeaderRef = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const root = sessionRootRef.current;
    const header = sessionHeaderRef.current;
    if (!root || !header) return;
    const updateHeaderHeight = () => root.style.setProperty("--session-header-height", `${Math.ceil(header.getBoundingClientRect().height)}px`);
    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);
    return () => observer.disconnect();
  }, [question?.id]);

  useLayoutEffect(() => {
    renderedMessageCountRef.current = messages.length;
    const resetQuestionScroll = () => {
      const root = sessionRootRef.current;
      root?.querySelectorAll<HTMLElement>(".message-list, .documents-pane, .document-preview, .stacked-document-list, .question-pane").forEach((pane) => pane.scrollTo({ top: 0, left: 0, behavior: "instant" }));
      for (let parent: HTMLElement | null = root; parent; parent = parent.parentElement) parent.scrollTo({ top: 0, left: 0, behavior: "instant" });
      window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    };
    resetQuestionScroll();
    let settleFrame = 0;
    const frame = window.requestAnimationFrame(() => { resetQuestionScroll(); settleFrame = window.requestAnimationFrame(resetQuestionScroll); });
    return () => { window.cancelAnimationFrame(frame); window.cancelAnimationFrame(settleFrame); };
  }, [question?.id]);

  const developmentConversationExpanded = isDevelopment && (activeQuestionState.attemptNumber > 0 || messages.some(({ author }) => author === "student"));
  useEffect(() => {
    if (!developmentConversationExpanded) return;
    const frame = window.requestAnimationFrame(() => {
      conversationRef.current?.scrollIntoView({ behavior: "auto", block: "start" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [developmentConversationExpanded, question?.id]);
  useEffect(() => {
    if (!choiceFeedback) return;
    const frame = window.requestAnimationFrame(() => {
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      choiceFeedbackRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "center" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [choiceFeedback]);

  useEffect(() => {
    if (!persistProgress || data.source === "server") return;
    let active = true;
    void createConfiguredDataRepository(window.localStorage).listStudentProgress().then((records) => {
      if (!active) return;
      setEngineState((current) => {
        const restored = restoreStudentProgress(current, records[current.activityId]);
        if (restored.currentQuestionIndex !== current.currentQuestionIndex) setMessages(data.questions[restored.currentQuestionIndex]?.initialMessages ?? []);
        if (restored.summary) setFinalFeedbackDelivered(true);
        return restored;
      });
    }).catch(() => { if (active) setPersistenceMessage("Ta progression n’a pas pu être chargée. Tu peux continuer et réessayer plus tard."); }).finally(() => { if (active) setProgressReady(true); });
    return () => { active = false; };
  }, [data.questions, data.source, persistProgress]);

  useEffect(() => {
    if (!persistProgress || !progressReady) return;
    const progressContract = createStudentProgressContract(engineState);
    void (async () => {
      if (data.source === "server") {
        const result = await saveStudentProgressToDatabase(progressContract);
        if (!result.ok) throw new Error(result.error);
      } else {
        await createConfiguredDataRepository(window.localStorage).saveStudentProgress(progressContract);
      }
    })().catch(() => setPersistenceMessage("Ta progression n’a pas pu être enregistrée. Vérifie ta connexion, puis réessaie."));
  }, [data.source, engineState, persistProgress, progressReady]);

  useEffect(() => {
    if (messages.length <= renderedMessageCountRef.current) {
      renderedMessageCountRef.current = messages.length;
      return;
    }
    renderedMessageCountRef.current = messages.length;
    const region = messagesRegionRef.current;
    const newestMessage = newestMessageRef.current;
    const review = region ? [...region.querySelectorAll<HTMLElement>(".arp-correction-review")].at(-1) : undefined;
    if (isDevelopment && messages.at(-1)?.arpReview && review) review.scrollIntoView({ block: "start", behavior: "auto" });
    else if (region && newestMessage) revealNewestConversationMessage(region, newestMessage, hasWrittenRubric);
  }, [isDevelopment, messages, hasWrittenRubric]);

  useEffect(() => {
    if (hasWrittenRubric || !completionReady || !messagesRegionRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      const region = messagesRegionRef.current;
      if (!region) return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      region.scrollTo({ top: region.scrollHeight, behavior: reducedMotion ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [completionReady, hasWrittenRubric]);

  useEffect(() => {
    if (!submitting && restoreResponseFocusRef.current) {
      restoreResponseFocusRef.current = false;
      responseInputRef.current?.focus({ preventScroll: isDevelopment });
    }
  }, [submitting, isDevelopment]);

  useEffect(() => {
    const textarea = responseInputRef.current;
    if (!textarea) return;
    const resizeTextarea = () => {
      const compact = isDevelopment && window.matchMedia("(max-width:720px)").matches;
      const minimumHeight = hasWrittenAnswer ? 44 : compact ? 56 : 88;
      const maximumHeight = compact ? 112 : 200;
      textarea.style.height = compact ? "0px" : "auto";
      textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, minimumHeight), maximumHeight)}px`;
      textarea.style.overflowY = textarea.scrollHeight > (conversationEnlarged ? textarea.clientHeight : maximumHeight) ? "auto" : "hidden";
    };
    resizeTextarea();
    window.addEventListener("resize", resizeTextarea);
    return () => window.removeEventListener("resize", resizeTextarea);
  }, [response, isDevelopment, conversationEnlarged, hasWrittenAnswer]);

  const embeddedPreview = previewNavigation && teacherPreview && !persistProgress && !classroomMode;
  const stepPreview = useEffectEvent((direction: -1 | 1) => {
    if (submitting || submissionLockRef.current) return;
    pendingSubmissionRef.current = null;
    setAnalysisUnavailable(false);
    setPersistenceMessage("");
    setShowPreview(false);
    moveToQuestion(direction);
    window.scrollTo({ top: 0, behavior: "instant" });
  });
  useEffect(() => {
    if (!embeddedPreview || window.parent === window) return;
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== window.parent) return;
      const message = event.data;
      if (message?.type === "socrato:preview-step" && (message.direction === -1 || message.direction === 1)) {
        stepPreview(message.direction);
      }
    }
    window.addEventListener("message", receive);
    return () => window.removeEventListener("message", receive);
  }, [embeddedPreview]);
  useEffect(() => {
    if (!embeddedPreview || window.parent === window) return;
    window.parent.postMessage({
      type: "socrato:preview-position", index: engineState.currentQuestionIndex, busy: submitting,
    }, window.location.origin);
  }, [embeddedPreview, engineState.currentQuestionIndex, submitting]);

  if (!question) return null;
  const questionHighlightKey = `socrato:question-highlights:${data.id}:${data.activityId}:${question.id}`;

  async function completeWithReferenceCorrection(content: string, studentMessageAlreadyAdded = false) {
    const submissionId = pendingSubmissionRef.current?.id ?? crypto.randomUUID();
    submissionLockRef.current = true;
    setSubmitting(true);
    setReferenceCorrectionMode(true);
    setAnalysisUnavailable(false);
    setPersistenceMessage("");
    if (!studentMessageAlreadyAdded) {
      setMessages((current) => [...current, { id: `student-${submissionId}`, author: "student", content }]);
      setResponse("");
    }
    try {
      const transition = skipQuestionAfterAnalysisUnavailable(engineDefinition, engineState);
      let nextState = transition.state;
      if (transition.sessionCompleted) nextState = await finalizePedagogicalSession(nextState);
      let progressAlreadySaved = false;
      if (persistProgress && data.source === "server") {
        const saved = await saveStudentProgressToDatabase(createStudentProgressContract(nextState), {
          submissionId,
          expectedQuestionId: activeQuestionState.questionId,
          expectedCurrentQuestionIndex: engineState.currentQuestionIndex,
        });
        if (!saved.ok) throw new Error(saved.error);
        progressAlreadySaved = true;
      }
      if (transition.sessionCompleted && persistProgress && nextState.summary) await persistCompletedSession(nextState, progressAlreadySaved);
      if (nextState.currentQuestionIndex !== engineState.currentQuestionIndex) {
        setPendingNextState(nextState);
        setEngineState({ ...nextState, status: "active", currentQuestionIndex: engineState.currentQuestionIndex });
        setTimelineCompleted(true);
      } else {
        setEngineState(nextState);
      }
      setMessages((current) => [...current, { id: `socrato-reference-answer-${current.length}`, author: "socrato", content: referenceCorrectionMessage(question) }]);
      if (transition.sessionCompleted) setFinalFeedbackDelivered(true);
      pendingSubmissionRef.current = null;
    } catch (error) {
      setResponse(content);
      setPersistenceMessage(error instanceof Error ? error.message : "Le corrigé n’a pas pu être affiché. Réessaie.");
    } finally {
      analysisFallbackRef.current = false;
      submissionLockRef.current = false;
      setSubmitting(false);
    }
  }

  async function sendLocalResponse(override?: { content: string; displayContent: string; target?: { messageId: string; elementIndex: number; role: ARPRole; value: string } }) {
    const content = (override?.content ?? response).trim();
    if (!content || submitting || submissionLockRef.current || engineState.status === "completed" || (activeAttemptLimit !== null && activeQuestionState.attemptNumber >= activeAttemptLimit)) return;
    if (backup.blocked) return;
    backup.checkpoint();
    if (referenceCorrectionMode) {
      await completeWithReferenceCorrection(content);
      return;
    }
    if (!isDevelopment && consolidationCoachStep !== null && consolidationCoachStep < 3 && data.consolidationStrategyLabel && data.consolidationContext) {
      const activeCoachLabel = consolidationCoachLabel(question, data.consolidationStrategyLabel);
      const studentMessage = { id: `student-coach-${messages.length}`, author: "student" as const, content };
      setMessages((current) => [...current, studentMessage]);
      setResponse("");
      setSubmitting(true);
      submissionLockRef.current = true;
      try {
        const coaching = await analyzeAuthorizedConsolidationCoachTurn({
          activityId: data.consolidationContext.parentActivityId,
          questionId: question.id,
          operationLabel: activeCoachLabel,
          step: consolidationCoachStep as 0 | 1 | 2,
          content,
        });
        if (!coaching.ok) throw new Error(coaching.error);
        setMessages((current) => [...current, { id: `socrato-coach-${current.length}`, author: "socrato", content: coaching.feedback }]);
        if (coaching.accepted) setConsolidationCoachStep((current) => current === null ? null : Math.min(3, current + 1));
      } catch (error) {
        setMessages((current) => [...current, { id: `socrato-coach-error-${current.length}`, author: "socrato", content: error instanceof Error ? error.message : "Socrato ne peut pas guider cette étape pour le moment." }]);
      } finally {
        submissionLockRef.current = false;
        setSubmitting(false);
        restoreResponseFocusRef.current = true;
      }
      return;
    }
    const pendingSubmission = pendingSubmissionRef.current?.questionId === activeQuestionState.questionId
      && pendingSubmissionRef.current.questionIndex === engineState.currentQuestionIndex
      && pendingSubmissionRef.current.content === content
      ? pendingSubmissionRef.current
      : { id: crypto.randomUUID(), questionId: activeQuestionState.questionId, questionIndex: engineState.currentQuestionIndex, content };
    pendingSubmissionRef.current = pendingSubmission;
    const optimisticMessageId = `student-${pendingSubmission.id}`;
    submissionLockRef.current = true;
    restoreResponseFocusRef.current = true;
    setSubmitting(true);
    setAnalysisUnavailable(false);
    setPersistenceMessage("");
    if (!override?.target) setMessages((current) => current.some(({ id }) => id === optimisticMessageId)
      ? current
      : [...current, { id: optimisticMessageId, author: "student", content: override?.displayContent ?? content }]);
    setResponse("");
    try {
      let consolidationPersistenceError = "";
      const transition = await withResponseAnalysisTimeout(submitStudentResponse(engineDefinition, engineState, content, analyzer, undefined, override?.target));
      if (analysisFallbackRef.current) {
        await completeWithReferenceCorrection(content, true);
        return;
      }
      let nextState = transition.state;
      if (transition.feedback?.technicalNotice
        && nextState.questionStates[engineState.currentQuestionIndex]?.attemptNumber === activeQuestionState.attemptNumber) {
        const outageFeedback = teacherApiTest && teacherAnalysisErrorRef.current
          ? `${teacherAnalysisErrorRef.current} Cette tentative ne compte pas.`
          : transition.feedback.studentFacingText;
        if (!override?.target) {
          setMessages((current) => [...current, { id: `socrato-analysis-unavailable-${current.length}`, author: "socrato", content: outageFeedback }]);
          setResponse(content);
          setAnalysisUnavailable(true);
        }
        return;
      }
      if (transition.sessionCompleted) {
        nextState = await finalizePedagogicalSession(nextState);
        if (data.source === "server" && nextState.summary) {
          const personalized = await personalizeCompletedStudentSummary(nextState.summary);
          nextState = { ...nextState, summary: personalized.summary };
        }
        if (data.source === "server" && data.consolidationContext && data.consolidationContext.source !== "teacher_assigned") {
          const result = [...nextState.questionStates].reverse().find(({ result }) => Boolean(result))?.result;
          const saved = await saveConsolidationOutcomeToDatabase({
            activityId: data.consolidationContext.parentActivityId,
            strategyKey: data.consolidationContext.strategyKey,
            strategyLabel: data.consolidationContext.strategyLabel,
            targetOperationId: data.consolidationContext.targetOperationId,
            successful: Boolean(result && result.status !== "to_work_on"),
            attemptNumber: result?.attemptNumber ?? activeQuestionState.attemptNumber + 1,
            completedAt: nextState.summary?.completedAt ?? new Date().toISOString(),
            observation: result?.observedStrengths.find((entry) => entry.trim().length > 20),
            source: data.consolidationContext.source,
          });
          if (!saved.ok) consolidationPersistenceError = saved.error;
        }
      }
      let progressAlreadySaved = false;
      if (persistProgress && data.source === "server") {
        const result = await saveStudentProgressToDatabase(createStudentProgressContract(nextState), {
          submissionId: pendingSubmission.id,
          expectedQuestionId: activeQuestionState.questionId,
          expectedCurrentQuestionIndex: engineState.currentQuestionIndex,
        });
        if (!result.ok) throw new Error(result.error);
        progressAlreadySaved = true;
      }
      if (transition.sessionCompleted && persistProgress && nextState.summary) await persistCompletedSession(nextState, progressAlreadySaved);
      if (transition.sessionCompleted && data.source === "server" && data.consolidationContext?.source === "teacher_assigned") {
        const result = [...nextState.questionStates].reverse().find(({ result }) => Boolean(result))?.result;
        const saved = await saveConsolidationOutcomeToDatabase({
          activityId: data.consolidationContext.parentActivityId,
          strategyKey: data.consolidationContext.strategyKey,
          strategyLabel: data.consolidationContext.strategyLabel,
          targetOperationId: data.consolidationContext.targetOperationId,
          successful: Boolean(result && result.status !== "to_work_on"),
          attemptNumber: result?.attemptNumber ?? activeQuestionState.attemptNumber + 1,
          completedAt: nextState.summary?.completedAt ?? new Date().toISOString(),
          observation: result?.observedStrengths.find((entry) => entry.trim().length > 20),
          source: "teacher_assigned",
        });
        if (!saved.ok) consolidationPersistenceError = saved.error;
      }
      if (nextState.currentQuestionIndex !== engineState.currentQuestionIndex) {
        setPendingNextState(nextState);
        setEngineState({ ...nextState, status: "active", currentQuestionIndex: engineState.currentQuestionIndex });
        setTimelineCompleted(true);
      } else {
        setEngineState(nextState);
      }
      if (transition.feedback) {
        const feedback = transition.feedback;
        const analysis = nextState.questionStates[engineState.currentQuestionIndex]?.lastAnalysis;
        if (isDevelopment && override?.target && analysis?.arpAnalysis?.length) {
          // Mise à jour de la même discussion : le résultat reste sous la case envoyée.
          const target = override.target;
          setMessages((current) => {
            const previous = current.find((message) => message.id === target.messageId);
            const sourceMessage = current.findLast((message) => message.author === "student" && message.arpAnnotation);
            const elements = analysis.arpAnalysis!.map((element, elementIndex) => {
              const copy = { ...element };
              for (const role of ARP_ROLES) {
                const oldQuote = previous?.arpReview?.elements[elementIndex]?.[role].quote;
                const fallback = elementIndex === target.elementIndex && role === target.role ? target.value.trim() : oldQuote;
                if (fallback && content.includes(fallback) && ((elementIndex === target.elementIndex && role === target.role) || !copy[role].quote || fallback.includes(copy[role].quote))) copy[role] = { ...copy[role], quote: fallback };
              }
              return copy;
            });
            const revision = createResponseRevision(content, analysis);
            const updatedReview = { sourceText: content, elements, correctionQuote: revision?.passage.quote,
              score: analysis.sectionCScore, previous: previous?.arpReview?.score,
              initial: previous?.arpReview?.initial ?? previous?.arpReview?.score?.total };
            return current.map((message) => message.id === target.messageId
              ? { ...message, content: "", revision, arpReview: updatedReview }
              : message.id === sourceMessage?.id ? { ...message, arpAnnotation: updatedReview } : message);
          });
        } else {
          const graded = analysis !== activeQuestionState.lastAnalysis && !transition.hint && !feedback.technicalNotice;
          const conversationFeedback = transition.hint ? `${feedback.studentFacingText}\n\nIndice\n${transition.hint.text}` : graded
            ? encourage(feedback, analysis, !!activeQuestionState.lastAnalysis) : feedback.studentFacingText;
          const revision = graded ? createResponseRevision(content, analysis) : undefined;
          const review = isDevelopment && analysis?.arpAnalysis?.length ? { sourceText: content, elements: analysis.arpAnalysis, score: analysis.sectionCScore, correctionQuote: revision?.passage.quote } : undefined;
          setMessages((current) => [...current.map((message) => message.id === optimisticMessageId && review ? { ...message, arpAnnotation: review } : message), {
            id: `socrato-${current.length}`, author: "socrato", content: conversationFeedback,
            revision, arpReview: review,
          }]);
        }
        if (transition.sessionCompleted) setFinalFeedbackDelivered(true);
      }
      setPersistenceMessage(consolidationPersistenceError);
      setAnalysisUnavailable(false);
      pendingSubmissionRef.current = null;
      return nextState.questionStates[engineState.currentQuestionIndex]?.lastAnalysis;
    } catch (error) {
      setMessages((current) => current.filter(({ id }) => id !== optimisticMessageId));
      setResponse(content);
      setPersistenceMessage(error instanceof Error ? error.message : "Ta réponse n’a pas pu être enregistrée. Réessaie.");
    } finally {
      submissionLockRef.current = false;
      setSubmitting(false);
    }
  }

  async function continueWithoutEvaluation() {
    if (submitting || !analysisUnavailable) return;
    setSubmitting(true);
    try {
      const transition = skipQuestionAfterAnalysisUnavailable(engineDefinition, engineState);
      let nextState = transition.state;
      if (transition.sessionCompleted) {
        nextState = await finalizePedagogicalSession(nextState);
        if (data.source === "server" && nextState.summary) {
          const personalized = await personalizeCompletedStudentSummary(nextState.summary);
          nextState = { ...nextState, summary: personalized.summary };
        }
      }
      if (persistProgress && data.source === "server") {
        const saved = await saveStudentProgressToDatabase(createStudentProgressContract(nextState));
        if (!saved.ok) throw new Error(saved.error);
      }
      if (transition.sessionCompleted && persistProgress && nextState.summary) await persistCompletedSession(nextState, true);
      if (nextState.currentQuestionIndex !== engineState.currentQuestionIndex) {
        setPendingNextState(nextState);
        setEngineState({ ...nextState, status: "active", currentQuestionIndex: engineState.currentQuestionIndex });
        setTimelineCompleted(true);
      } else {
        setEngineState(nextState);
      }
      setMessages((current) => [...current, { id: `socrato-degraded-${current.length}`, author: "socrato", content: transition.feedback?.studentFacingText ?? "Ta réponse est conservée sans évaluation." }]);
      if (transition.sessionCompleted) setFinalFeedbackDelivered(true);
      setResponse("");
      setPersistenceMessage("");
      setAnalysisUnavailable(false);
      pendingSubmissionRef.current = null;
    } catch (error) {
      setPersistenceMessage(error instanceof Error ? error.message : "Le passage en mode dégradé n’a pas pu être enregistré.");
    } finally {
      setSubmitting(false);
    }
  }

  function submitLocalResponse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendLocalResponse();
  }

  function obtainLocalHint() {
    if (engineState.status === "completed") return;
    const transition = requestNextHint(engineDefinition, engineState);
    setEngineState(transition.state);
    const hint = transition.hint;
    if (isMultipleChoice) {
      setCurrentHint(hint?.text ?? null);
    } else if (hint) {
      setMessages((current) => [...current, {
        id: `socrato-hint-${current.length}`,
        author: "socrato",
        content: `Voici un indice : ${hint.text}`,
      }]);
    }
  }

  const responseUnavailable = backup.blocked || !!pendingNextState || submitting || engineState.status === "completed" || (activeAttemptLimit !== null && activeQuestionState.attemptNumber >= activeAttemptLimit);
  const sendUnavailable = !response.trim() || responseUnavailable;
  const latestARPReviewIndex = messages.findLastIndex((message) => Boolean(message.arpReview));
  const drafting = writingWorkspace && latestARPReviewIndex < 0 && engineState.status !== "completed" && !pendingNextState;
  const taskContext = question.developmentContext ? <p className={writingWorkspace ? "section-c-context" : undefined}><QuestionTextHighlighter text={question.developmentContext} storageKey={`${questionHighlightKey}:context`} /></p> : null;
  const [taskIntro, ...taskSteps] = isDevelopment ? question.instruction.split("\n") : [];
  const taskNote = isDevelopment && <p><QuestionTextHighlighter text={taskIntro} storageKey={`${questionHighlightKey}:instruction`} /></p>;
  const taskItems = taskSteps.map((instruction, index) => instruction.trim() &&
    <li key={`${index}:${instruction}`}><QuestionTextHighlighter text={instruction} storageKey={`${questionHighlightKey}:instruction:${index}`} /></li>);
  // Keep an introduction such as “Tu dois …” together with its list.
  const noteFirst = /:\s*$/.test(taskIntro);
  const taskInstructions = writingWorkspace ? <div className="section-c-instructions">
    {noteFirst && taskNote}
    {taskSteps.length > 0 && <ol>{taskItems}</ol>}
    {!noteFirst && taskNote}
  </div> : isDevelopment && <>
    {taskNote}
    {taskSteps.length > 0 && <ul style={{ listStyle: "disc", paddingInlineStart: 20, marginBlockStart: 6 }}>{taskItems}</ul>}
  </>;
  const taskReminder = writingWorkspace && <SectionCTaskReminder>
    {taskContext}
    <h3><QuestionTextHighlighter text={question.prompt} storageKey={`${questionHighlightKey}:prompt`} /></h3>
    {taskInstructions}
  </SectionCTaskReminder>;
  const usesEmbeddedMapDocuments = interactiveEnhancementsReady && isInteractiveAssociation && (isUrbanCityMap(question.id) || Boolean(question.associationInteraction?.causeDocuments?.length));
  const usesEmbeddedAssociationDocumentBank = interactiveEnhancementsReady && isInteractiveAssociation && Boolean(question.associationInteraction?.items.some(({ documentId }) => documentId));
  const fitAllDocuments = questionDocuments.length > 0 && !isDevelopment && !isInteractive;
  const useStackedDocuments = questionDocuments.length > 0 && !isInteractiveTimeline && !isInteractiveAssociation;
  const isShortAnswerWithoutDocuments = question.format === "short-answer" && questionDocuments.length === 0;

  async function completeObjectiveQuestion(satisfactory: boolean | null, recordedAttemptNumber?: number, missedFields = isMultipleChoice ? ["choice"] : []) {
    const questionState = engineState.questionStates[engineState.currentQuestionIndex];
    if (!questionState || questionState.status === "completed") return;
    const completedAt = new Date().toISOString();
    const receivedHelp = Math.max(questionState.attemptNumber, recordedAttemptNumber ?? 0) > 1 || questionState.hintLevel > 0;
    const status = satisfactory ? receivedHelp ? "to_consolidate" as const : "mastered" as const : "to_work_on" as const;
    const result = {
      sessionId: questionState.sessionId,
      activityId: questionState.activityId,
      questionId: questionState.questionId,
      notionId: questionState.notionId,
      primaryOperationId: questionState.primaryOperationId,
      operationIds: [...questionState.operationIds],
      historicalKnowledgeIds: [...questionState.historicalKnowledgeIds],
      documentIds: [...questionState.documentIds],
      attemptNumber: Math.max(1, questionState.attemptNumber, recordedAttemptNumber ?? 0),
      hintLevel: questionState.hintLevel,
      status,
      advancedMastery: satisfactory === true && !receivedHelp,
      demonstratedKnowledgeIds: satisfactory ? [...questionState.historicalKnowledgeIds] : [],
      demonstratedOperationIds: satisfactory ? [...questionState.operationIds] : [],
      observedStrengths: satisfactory ? ["Tu as correctement mobilisé les connaissances et la démarche demandées."] : [],
      consolidationTargets: satisfactory ? [] : [getSectionBActivity(question.id) ? "Revois les cases à corriger dans ton schéma." : "Revois les associations attendues avant de poursuivre."],
      questionPrompt: question.prompt,
      completedAt,
    };
    const questionStates = engineState.questionStates.with(engineState.currentQuestionIndex, {
      ...questionState, attemptNumber: result.attemptNumber, status: "completed" as const,
      ...(satisfactory === false && missedFields?.length ? { missedFields } : {}),
      ...(satisfactory === null ? { skippedWithoutEvaluation: true } : { result }),
    });
    const isLastQuestion = engineState.currentQuestionIndex === data.questions.length - 1;
    let nextState: PedagogicalSessionState = { ...engineState, status: isLastQuestion ? "completed" : "active", questionStates };
    if (isLastQuestion) {
      nextState = await finalizePedagogicalSession(nextState);
      if (data.source === "server" && nextState.summary) {
        const personalized = await personalizeCompletedStudentSummary(nextState.summary);
        nextState = { ...nextState, summary: personalized.summary };
      }
      if (persistProgress && nextState.summary) await persistCompletedSession(nextState);
      setFinalFeedbackDelivered(true);
    }
    setEngineState(nextState);
  }

  function recordObjectiveAttempt(attemptNumber: number) {
    setEngineState((current) => {
      const currentQuestion = current.questionStates[current.currentQuestionIndex];
      if (!currentQuestion || currentQuestion.status === "completed") return current;
      return {
        ...current,
        questionStates: current.questionStates.with(current.currentQuestionIndex, {
          ...currentQuestion,
          attemptNumber: Math.max(currentQuestion.attemptNumber, attemptNumber),
          status: "awaiting_response",
        }),
      };
    });
  }

  function recordObjectiveHint() {
    if (activeQuestionState.hintLevel >= MAX_EXPLICIT_HINT_LEVEL) return;
    setEngineState(requestNextHint(engineDefinition, engineState).state);
  }

  async function persistCompletedSession(state: PedagogicalSessionState, progressAlreadySaved = false) {
    if (!state.summary) return;
    try {
      if (data.source === "server") {
        if (!progressAlreadySaved) {
          const progressResult = await saveStudentProgressToDatabase(createStudentProgressContract(state));
          if (!progressResult.ok) throw new Error(progressResult.error);
        }
        const outcomeResult = await saveStudentOutcomeToDatabase(state.summary);
        if (!outcomeResult.ok) throw new Error(outcomeResult.error);
      } else {
        const summary = { ...state.summary, ...dashboardGuidance(data.questions, state.questionStates) };
        await createConfiguredDataRepository(window.localStorage).saveStudentOutcome(summary);
      }
    } catch {
      setPersistenceMessage(isDevelopment ? "Ta réponse n’a pas pu être enregistrée. Réessaie avant de quitter." : "Ton bilan n’a pas pu être enregistré. Réessaie avant de quitter.");
    }
  }

  function moveToQuestion(direction: -1 | 1) {
    const nextIndex = Math.max(0, Math.min(data.questions.length - 1, engineState.currentQuestionIndex + direction));
    const nextQuestion = data.questions[nextIndex];
    if (!nextQuestion || nextIndex === engineState.currentQuestionIndex) return;
    setEngineState((current) => ({ ...current, status: "active", currentQuestionIndex: nextIndex }));
    setMessages(referenceCorrectionMode
      ? [{ id: `socrato-reference-correction-${nextIndex}`, author: "socrato", content: REFERENCE_CORRECTION_OPENING }]
      : nextQuestion.format !== "development-150" && data.consolidationStrategyLabel && data.consolidationContext
      ? [{ id: `socrato-consolidation-strategy-${nextIndex}`, author: "socrato", content: consolidationCoachOpening(consolidationCoachLabel(nextQuestion, data.consolidationStrategyLabel), nextQuestion.prompt) }]
      : nextQuestion.initialMessages);
    setConsolidationCoachStep(nextQuestion?.format !== "development-150" && data.consolidationStrategyLabel && data.consolidationContext ? 0 : null);
    setResponse("");
    setCurrentHint(null);
    setSelectedAnswer(null);
    setChoiceFeedback(null);
    setTimelineCompleted(false);
    setPendingNextState(null);
    setFinalFeedbackDelivered(false);
  }

  function continueAfterSocratoFeedback() {
    if (!pendingNextState) return;
    const nextQuestion = data.questions[pendingNextState.currentQuestionIndex];
    setEngineState(pendingNextState);
    if (nextQuestion) setMessages(referenceCorrectionMode
      ? [{ id: `socrato-reference-correction-${pendingNextState.currentQuestionIndex}`, author: "socrato", content: REFERENCE_CORRECTION_OPENING }]
      : nextQuestion.format !== "development-150" && data.consolidationStrategyLabel && data.consolidationContext
      ? [{ id: `socrato-consolidation-strategy-${pendingNextState.currentQuestionIndex}`, author: "socrato", content: consolidationCoachOpening(consolidationCoachLabel(nextQuestion, data.consolidationStrategyLabel), nextQuestion.prompt) }]
      : nextQuestion.initialMessages);
    setConsolidationCoachStep(nextQuestion?.format !== "development-150" && data.consolidationStrategyLabel && data.consolidationContext ? 0 : null);
    setResponse("");
    setCurrentHint(null);
    setSelectedAnswer(null);
    setChoiceFeedback(null);
    setTimelineCompleted(false);
    setPendingNextState(null);
  }

  async function verifyMultipleChoiceAnswer() {
    const correct = checkChoice(question.answerOptions, selectedAnswer);
    if (correct === undefined) return setChoiceFeedback(unverifiableAnswer);
    const nextAttempt = activeQuestionState.attemptNumber + 1;
    const exhausted = !projection && !correct && nextAttempt >= MAX_PEDAGOGICAL_ATTEMPTS;
    if (projection) {
      setChoiceFeedback(correct ? "Bonne réponse ! 1 sur 1." : "Réponse incorrecte. 0 sur 1.");
    } else setChoiceFeedback(correct
      ? `Bonne réponse ! ${question.answerExplanation ?? "Cet ordre respecte la succession chronologique des événements."}`
      : exhausted
        ? `Tu as fait trois essais sérieux. Ce point reste à consolider. ${question.answerExplanation ? `Réponse attendue : ${question.answerExplanation}` : "Compare maintenant les choix avec les documents avant de poursuivre."}`
        : "Pas tout à fait. " + sectionARetry(question.id, nextAttempt, selectedAnswer));
    if (correct) {
      setTimelineCompleted(true);
      await completeObjectiveQuestion(true, nextAttempt);
    } else if (exhausted) {
      setTimelineCompleted(true);
      await completeObjectiveQuestion(false, nextAttempt);
    } else {
      recordObjectiveAttempt(nextAttempt);
    }
  }

  const nextQuestionButton = (
    <button type="button" className="socrato-next-question section-a-next" onClick={() => moveToQuestion(1)}>Question suivante →</button>
  );

  const guidancePreview = data.dashboardHref.startsWith("/teacher/activities/intellectual-operations?");
  const classroomHref = guidancePreview ? data.dashboardHref : "/teacher/activities/new?mode=classroom";
  const classroomReturn = projection?.next ? <button className="socrato-next-question section-a-next" onClick={projection.next}>Question suivante →</button> : <Link className="socrato-next-question section-a-next" href={classroomHref}>{guidancePreview ? "Retour au guidage" : "Choisir d’autres questions"} →</Link>;
  const completionAction = completionReady && engineState.summary
    ? classroomMode ? classroomReturn : <SessionCompletionLink compact={hasWrittenRubric} href={completionHref} onPreview={temporaryDashboard ? openPreview : undefined} />
    : null;
  const classroomSkip = classroomMode && progress.current < progress.total && !pendingNextState && !timelineCompleted
    ? <button type="button" className="session-back classroom-skip" disabled={submitting} onClick={() => {
        setAnalysisUnavailable(false);
        setPersistenceMessage("");
        pendingSubmissionRef.current = null;
        moveToQuestion(1);
      }}>Passer la question →</button>
    : null;

  function renderMultipleChoiceResponse(useFullPanel = false) {
    const showNext = activeQuestionState.status === "completed" && engineState.currentQuestionIndex < data.questions.length - 1;
    return (
      <section ref={choiceFeedbackRef} className={`multiple-choice-response${useFullPanel && !choiceFeedback ? " multiple-choice-socrato-panel" : ""}`} aria-label="Validation du choix de réponse">
        {choiceFeedback ? (
          <div className={choiceFeedback.startsWith("Bonne") ? "choice-feedback-correct" : "choice-feedback-retry"} role="status">
            <strong>Socrato</strong>
            <p>{choiceFeedback}</p>
          </div>
        ) : (
          <div className="multiple-choice-socrato-welcome"><article><strong>Socrato</strong><p>{SOCRATO_INITIAL_RESPONSE_PROMPT}</p></article></div>
        )}
        {choiceFeedback && showNext ? nextQuestionButton : null}
        {completionAction}
      </section>
    );
  }

  function exitTeacherPreview() {
    window.close();
    window.setTimeout(() => {
      if (!window.closed) window.location.assign(teacherPreviewExitHref);
    }, 120);
  }

  const continuation = (timelineCompleted || completionReady) ? (
    engineState.currentQuestionIndex < data.questions.length - 1
      ? nextQuestionButton
      : completionReady && engineState.summary
        ? classroomMode ? classroomReturn : temporaryDashboard
            ? <button className="interactive-bilan" type="button" onClick={openPreview}>Voir mon bilan →</button>
            : <Link className="interactive-bilan" href={completionHref}>Voir mon bilan →</Link>
        : <button type="button" disabled aria-busy="true">Préparation du bilan…</button>
  ) : null;
  const interactiveProps: ObjectiveQuestionProps = {
    question, highlightScope: questionHighlightKey, operationLabel: primaryOperation?.label,
    initialAttempts: activeQuestionState.attemptNumber, initialHintLevel: activeQuestionState.hintLevel,
    onAttempt: recordObjectiveAttempt, onHint: recordObjectiveHint, continuation,
    onComplete(satisfactory, attemptNumber, missedFields) {
      setTimelineCompleted(true);
      void completeObjectiveQuestion(satisfactory, attemptNumber, missedFields);
    },
  };

  if (schema && data.sectionBScope) {
    if (previewOpen && engineState.summary) return <PreviewDashboard revision={showPreview === "revision"} data={data} summary={engineState.summary} questionStates={engineState.questionStates} />;
    return <ClassroomDocuments.Provider value={classroomMode}><SectionBSession key={question.id} template={schema.id} scope={data.sectionBScope} backHref={classroomMode ? classroomHref : undefined}
      onComplete={interactiveProps.onComplete}>
      <aside className="schema-session-nav" aria-label="Progression de l’activité">
        {classroomMode && <Link href={classroomHref}>← Autres questions</Link>}
        Question {progress.current} sur {progress.total}
        {classroomSkip}
        {persistenceMessage && <span role="alert">{persistenceMessage}</span>}
        {activeQuestionState.status === "completed" && progress.current < progress.total ? nextQuestionButton : continuation}
      </aside>
    </SectionBSession></ClassroomDocuments.Provider>;
  }

  return (
    <ClassroomDocuments.Provider value={classroomMode}>
    {previewOpen && engineState.summary ? <PreviewDashboard revision={showPreview === "revision"} data={data} summary={engineState.summary} questionStates={engineState.questionStates} /> : null}
    <main style={previewOpen ? { display: "none" } : undefined} data-question-id={question.id} data-section-a={isSectionA || undefined} data-writing-expanded={conversationEnlarged || undefined} ref={sessionRootRef} className={`learning-session min-h-screen${teacherPreview && !teacherApiTest ? " teacher-preview-session" : ""}${classroomMode ? " classroom-session" : ""}`}>
      {teacherPreview && !teacherApiTest ? <nav className="teacher-preview-navigation" aria-label="Navigation du test enseignant"><strong>Mode test enseignant · aucune réponse enregistrée</strong><div><button type="button" disabled={engineState.currentQuestionIndex === 0} onClick={() => moveToQuestion(-1)}>← Question précédente</button><span>{progress.current === progress.total ? `Dernière question · ${progress.current} sur ${progress.total}` : `Question ${progress.current} sur ${progress.total}`}</span><button type="button" disabled={engineState.currentQuestionIndex >= data.questions.length - 1} onClick={() => moveToQuestion(1)}>Question suivante →</button><button type="button" className="teacher-preview-close" onClick={exitTeacherPreview}>Fermer l’aperçu</button></div></nav> : null}
      <header ref={sessionHeaderRef} className="session-header">
        <div className="session-header-top">
          <Link href={classroomMode ? classroomHref : data.dashboardHref} className="session-brand" aria-label={classroomMode ? "Retour au mode classe" : "Retour au tableau de bord Socrato"}>
            <Image src="/logos/socrato-logo-blanc-recadre.png" alt="Logo Socrato" width={38} height={38} priority unoptimized />
            <span className="session-brand-copy">
              <span className="session-brand-name">SOCRATO</span>
              <span className="session-brand-signature">{classroomMode ? "MODE CLASSE" : "SÉANCE D’APPRENTISSAGE"}</span>
            </span>
          </Link>
          <div className="session-title-block">
            <h1>{heading.primaryTitle}</h1>
            {question.id === "question:transversal:industrialisation:comparaison-deux-phases" ? <span>Québec · 1840–1945</span> : <>
              {heading.contextualNotion && !duplicateNotion ? <strong>{heading.contextualNotion}</strong> : null}
              <span>Période historique · {question.individualContext?.periodLabel ?? getHistoricalPeriodLabel(data.historicalPeriod)}</span>
            </>}
          </div>
          <div className="session-header-actions"><ThemeToggle />{teacherPreview || classroomMode ? null : <StudentLogoutButton />}</div>
        </div>
        <div className="session-nav-row">
          <Link href={classroomMode ? classroomHref : data.dashboardHref} className="session-back"><span aria-hidden="true">←</span> {guidancePreview ? "Retour au guidage" : classroomMode ? "Autres questions" : "Retour au tableau de bord"}</Link>
          {classroomSkip}
          {data.questions.length > 0 ? <section className="student-activity-progress" aria-label={`Question ${progress.current} sur ${progress.total}, progression ${progress.percent} %`}><span>{progress.current === progress.total ? `Dernière question · ${progress.current}/${progress.total}` : `Question ${progress.current}/${progress.total}`}</span><span className="student-activity-progress__track" aria-hidden="true"><span style={{ width: `${progress.percent}%` }} /></span><strong>{progress.percent}%</strong></section> : null}
        </div>
      </header>
      {persistenceMessage && !analysisUnavailable ? <div className="session-data-error" role="alert"><p>{persistenceMessage}</p></div> : null}

      <div data-writing-workspace={writingWorkspace || undefined} className={`session-layout${isInteractive ? " session-layout--timeline" : ""}${fitAllDocuments ? " session-layout--fit-documents" : ""}${questionDocuments.length > 0 && !usesEmbeddedMapDocuments && !usesEmbeddedAssociationDocumentBank ? " session-layout--with-documents" : ""}${isMultipleChoice && questionDocuments.length > 0 ? " session-layout--choice-with-documents" : ""}${questionDocuments.length === 0 && isMultipleChoice ? " session-layout--choice-no-documents" : ""}${isShortAnswerWithoutDocuments ? " session-layout--short-answer-no-documents" : ""}${isDevelopment ? " session-layout--development" : ""}`}>
        {isInteractiveCausalChain && question.causalChainInteraction ? (
          <InteractiveCausalChainQuestion key={question.id} {...interactiveProps} />
        ) : isInteractiveTimeline && question.timelineInteraction ? (
          <InteractiveTimelineQuestion key={question.id} {...interactiveProps} classroomMode={classroomMode} />
        ) : isInteractiveAssociation && question.associationInteraction?.categories?.length ? (
          <InteractiveCompetencyCategorizationQuestion key={question.id} {...interactiveProps} documents={questionDocuments} />
        ) : isInteractiveAssociation && question.associationInteraction ? (
          <InteractiveAssociationQuestion key={question.id} {...interactiveProps} documents={questionDocuments} />
        ) : <>
        <section className="question-pane" aria-labelledby="question-section-title">
          <div className={hasWrittenRubric ? "question-module rubric-question" : "question-module"}>
            <div className={`question-card${isShortAnswerWithoutDocuments ? " question-card--short-no-documents" : ""}`}>
              <div className="question-card-meta">
                <h2 id="question-section-title">Question {question.number}</h2>
                <OperationHelp key={question.id} operationId={question.primaryOperationId} label={primaryOperation?.label} />
                {canExpandConversation && <button type="button" ref={expandButtonRef} className="classroom-expand"
                  aria-controls="question-section-title question-conversation" aria-expanded={conversationEnlarged}
                  title={conversationEnlarged ? "Réduire et revenir aux documents (Échap)" : "Agrandir la question et la conversation avec Socrato"}
                  onClick={() => setWide?.(!conversationEnlarged)}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d={conversationEnlarged ? "M9 3v6H3m18 0h-6V3M3 15h6v6m6 0v-6h6" : "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"} />
                  </svg>
                  {conversationEnlarged ? "Réduire" : "Agrandir"}
                </button>}
              </div>
              {taskContext}
              <div className="question-card-heading-row">
                <h3 id="question-title"><QuestionTextHighlighter text={question.prompt} storageKey={`${questionHighlightKey}:prompt`} /></h3>
                {question.vocabularyNote && (
                  <p className="question-vocabulary-note">
                    <strong>{question.vocabularyNote.term}</strong> — {question.vocabularyNote.definition}
                  </p>
                )}
              </div>
              {isDevelopment ? (
                <div style={{ marginTop: 8 }}>
                  {taskInstructions}
                  {!schemaPlan && latestARPReviewIndex < 0 && <SectionCRubric labels={sectionCPlanColumns(question.id)} />}
                </div>
              ) : question.primaryOperationId === "causal_connections" && question.instruction.includes("\n") ? (
                <div className="causal-question-instructions">
                  <p><QuestionTextHighlighter text={question.instruction.split("\n")[0]} storageKey={`${questionHighlightKey}:instruction`} /></p>
                  <ul>
                    {question.instruction.split("\n").slice(1).filter(Boolean).map((element, index) => <li key={`${index}:${element}`}><QuestionTextHighlighter text={element} storageKey={`${questionHighlightKey}:instruction:${index}`} /></li>)}
                  </ul>
                </div>
              ) : null}
              {isMultipleChoice && question.answerOptions ? (
                <div className={`multiple-choice-options${question.answerOptions.some(option => option.imageUrl) ? " multiple-choice-options--maps" : ""}`} role="radiogroup" aria-label="Choix de réponse">
                  {question.answerOptions.map((option) => (
                    <div key={option.label} className={option.imageUrl ? "map-answer-card" : "text-answer-card"}>
                    <button type="button" role="radio" aria-checked={selectedAnswer === option.label} disabled={activeQuestionState.status === "completed"} onClick={() => { setSelectedAnswer(option.label); setChoiceFeedback(null); }}>
                      <strong>{option.label}</strong><span>{option.text}{option.imageUrl && selectedAnswer === option.label ? " — ✓ Sélectionnée" : ""}</span>{option.imageUrl ? <Image src={option.imageUrl} alt={option.imageAlt ?? option.text} width={4096} height={3366} sizes="(max-width: 800px) 90vw, 45vw" unoptimized /> : null}
                    </button>
                    {option.imageUrl ? <button type="button" className="map-answer-expand" aria-label={`Agrandir la ${option.text.toLowerCase()}`} onClick={() => setExpandedChoice(option.label)}><DocumentExpandIcon /> Agrandir</button> : null}
                    {expandedChoice === option.label && option.imageUrl ? <MapAnswerDialog imageUrl={option.imageUrl} imageAlt={option.imageAlt ?? option.text} title={option.text} completed={activeQuestionState.status === "completed"} onClose={() => setExpandedChoice(null)} onChoose={() => { setSelectedAnswer(option.label); setChoiceFeedback(null); setExpandedChoice(null); }} /> : null}
                    </div>
                  ))}
                </div>
              ) : null}
              {isMultipleChoice && activeQuestionState.status !== "completed" ? <div className="multiple-choice-actions">
                <button type="button" className="multiple-choice-check" disabled={!selectedAnswer} onClick={() => void verifyMultipleChoiceAnswer()}>Vérifier ma réponse</button>
              </div> : null}
              {question.answerOptions?.some(option => option.imageCredit) ? <details className="map-source-details"><summary>Détails</summary>{[...new Set(question.answerOptions.map(option => option.imageCredit).filter(Boolean))].map(credit => <p key={credit}>{credit}</p>)}<a href="https://ouvert.canada.ca/fr/licence-du-gouvernement-ouvert-canada" target="_blank" rel="noreferrer">Consulter la licence</a></details> : null}
              {currentHint ? <p className="local-hint" role="status">{currentHint}</p> : null}
            </div>

            {writingWorkspace && questionDocuments.length > 0 && (
              <a className="section-c-dossier" href="#documents-title">
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
                  <path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1Zm0 0v14" />
                </svg>
                <strong>Dossier documentaire</strong>
                <span>{questionDocuments.length} document{questionDocuments.length > 1 ? "s" : ""} ↓</span>
              </a>
            )}
            {isMultipleChoice ? (question.answerOptions?.some(option => option.imageUrl) ? (choiceFeedback ? renderMultipleChoiceResponse() : null) : questionDocuments.length === 0 ? renderMultipleChoiceResponse(true) : choiceFeedback ? renderMultipleChoiceResponse() : null) : (
            <div className={`conversation-frame${isDevelopment ? " development-conversation-frame" : ""}`}>

            <section id="question-conversation" ref={conversationRef} className={`conversation${developmentConversationExpanded ? " conversation--expanded" : ""}`} aria-label="Conversation avec Socrato">
            {isDevelopment && !writingWorkspace && questionDocuments.length > 0 ? <div className="documentary-dossier-toolbar"><a className="documentary-dossier-link" href="#documents-title"><span aria-hidden="true">▤</span><span><strong>Dossier documentaire</strong><small>{questionDocuments.length} documents sous la conversation</small></span><span>Voir les documents ↓</span></a></div> : null}
            <div ref={messagesRegionRef} className="message-list" aria-live="polite" aria-relevant="additions">
              {messages.map((message, index) => (
                (isDevelopment && message.author === "student" && (message.arpAnnotation || (drafting && submitting))) ||
                (writingWorkspace && index === 0 && message.author === "socrato" && message.content === SOCRATO_INITIAL_RESPONSE_PROMPT && !message.arpReview)
              ) ? null : (
                <article ref={index === messages.length - 1 ? newestMessageRef : undefined} key={message.id} className={`message message-${message.author}${message.id.startsWith("socrato-analysis-unavailable-") ? " message--analysis-error" : ""}${isDevelopment && index === 0 && message.author === "socrato" ? " message--with-writing-plan" : ""}`}>
                  {isConscriptionQuestion && engineState.currentQuestionIndex === 0 && index === 0 &&
                    message.author === "socrato" && message.content === SOCRATO_INITIAL_RESPONSE_PROMPT && (
                      <Image className="conscription-avatar" src="/logos/socrato-logo-blanc-recadre.png" alt="" width={40} height={40} unoptimized />
                    )}
                  {!message.arpReview && <strong>{message.author === "student" ? "Toi" : "Socrato"}</strong>}
                  {isDevelopment && message.arpReview ? <ARPTextReview plan={schemaPlan} onDraft={text => backup.update({ response: text })} review={message.arpReview} pausedParts={arpWriting?.sourceText === message.arpReview.sourceText ? arpWriting.parts : []} onStartWriting={(elementIndex, role) => {
                    const sourceText = message.arpReview!.sourceText;
                    const partKey = `${elementIndex}:${role}`;
                    setArpWriting((current) => current?.sourceText === sourceText && current.parts.includes(partKey) ? current : { sourceText, parts: [...(current?.sourceText === sourceText ? current.parts : []), partKey] });
                  }} editable={index === latestARPReviewIndex && engineState.status !== "completed" && !pendingNextState} busy={submitting || backup.blocked} onRevise={async (elementIndex, role, value) => {
                    const updatedText = applyARPRevision(message.arpReview!, elementIndex, role, value);
                    const analysis = await sendLocalResponse({ content: updatedText, displayContent: value.trim(), target: { messageId: message.id, elementIndex, role, value } });
                    const element = analysis?.arpAnalysis?.[elementIndex];
                    if (!element) return null;
                    const part = element[role];
                    const linkIssue = role === "reason" && element.coherence.status === "to_review" && ARP_ROLES.every((key) => element[key].status === "present");
                    const success = part.status === "present" && !linkIssue;
                    const successMessages = schemaPlan ? { affirmation: "Ton élément de réponse est juste.", reason: "Ton explication est juste.", evidence: "Ce fait appuie bien ton explication." } : { affirmation: "Ton affirmation répond bien à cet élément de la question.", reason: "Ta raison explique bien ton affirmation.", evidence: "Ce fait appuie bien ton explication." };
                    const allSucceeded = analysis.pedagogicalOutcome === "satisfactory" && analysis.arpAnalysis!.every((item) => item.coherence.status === "sound" && ARP_ROLES.every((key) => item[key].status === "present"));
                    return { success, allSucceeded, feedback: success ? successMessages[role] : (linkIssue ? element.coherence.comment : part.comment) };
                  }} /> : null}
                  {!message.arpReview && !message.arpAnnotation ? <ConversationMessageContent content={index === 0 ? sectionCOpeningMessage(question.format, message.content, data.sectionCMethod) : message.content} revision={message.revision} /> : null}
                  {!projection && !writingWorkspace && isDevelopment && (!schemaPlan || latestARPReviewIndex < 0) && index === 0 && message.author === "socrato" ? <SectionCWritingPlan method={data.sectionCMethod} key={question.id} questionId={question.id} storageKey={planKey} backup={planBackup} /> : null}
                  {message.author === "socrato" && index === messages.length - 1 && pendingNextState ? <button type="button" className={isDevelopment ? "socrato-next-question" : "socrato-next-question section-a-next"} onClick={continueAfterSocratoFeedback}>
                    {isDevelopment ? "Continuer avec la question suivante →" : "Question suivante →"}
                  </button> : null}
                  {message.author === "socrato" && index === messages.length - 1 && analysisUnavailable ? <div className="analysis-recovery-actions">
                    {response.trim() ? <button type="button" className="socrato-next-question" disabled={submitting} onClick={() => void sendLocalResponse()}>Analyser ma réponse de nouveau</button> : null}
                    <button type="button" className="socrato-next-question" disabled={submitting} onClick={() => void continueWithoutEvaluation()}>Continuer sans accompagnement</button>
                  </div> : null}
                </article>
              ))}
              {submitting && latestARPReviewIndex < 0 ? <AnalysisWaiting label="Socrato analyse ta réponse" /> : null}
              {!hasWrittenRubric && completionAction}
            </div>
            {backup.status}
            {hasWrittenRubric && completionAction ? completionAction : writingWorkspace ? (
              drafting && (
                <div className="section-c-writing" key={question.id} hidden={submitting}>
                  <SectionCWritingPlan startClosed method={data.sectionCMethod} questionId={question.id} storageKey={planKey} backup={planBackup} taskReminder={taskReminder} />
                  <SectionCEditor value={response} disabled={!interactiveEnhancementsReady || responseUnavailable} busy={submitting}
                    onChange={text => { setResponse(text); backup.update({ response: text }); }}
                    onConfirm={() => void sendLocalResponse()} />
                </div>
              )
            ) : (
              <div className={`response-composer-slot${isDevelopment && latestARPReviewIndex >= 0 && !analysisUnavailable ? " response-composer-slot--arp-review" : ""}`}>
              <form className="response-composer" onSubmit={submitLocalResponse}>
                <div className="response-composer-shell">
                  <textarea ref={responseInputRef} id="student-response" aria-label="Réponse de l’élève"
                    enterKeyHint={isWrittenSectionA ? "send" : undefined}
                    onKeyDown={isWrittenSectionA ? (event) => {
                      if (event.key !== "Enter" || event.defaultPrevented || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
                      if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
                      event.preventDefault();
                      if (!event.repeat && !sendUnavailable) event.currentTarget.form?.requestSubmit();
                    } : undefined}
                    value={response} onChange={(event) => { setResponse(event.target.value); backup.update({ response: event.target.value }); }}
                    rows={hasWrittenAnswer ? 1 : 3} placeholder="Écris ta réponse ici…" disabled={responseUnavailable} />
                  <div className="composer-toolbar">
                  <button type="submit" className="composer-icon-button submit-button" disabled={sendUnavailable} aria-label="Envoyer ma réponse" title="Envoyer ma réponse">
                    <svg className="submit-arrow-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" /></svg>
                  </button>
                  </div>
                </div>
              </form>
              </div>
            )}
            </section>

            </div>
            )}
            {evaluation}
          </div>
        </section>

        {questionDocuments.length === 0 || usesEmbeddedMapDocuments ? null : <>
        <div className="documents-heading">
          <div className="documents-heading-copy">
            <h2 id="documents-title" tabIndex={writingWorkspace ? -1 : undefined} className="column-title">{isDevelopment ? "Dossier documentaire" : "Documents historiques"}</h2>
            {!drafting && taskReminder}
            {isDevelopment && <a className="documentary-return-link" href={drafting ? "#top" : "#question-conversation"}>↑ Revenir à mon texte</a>}
          </div>
        </div>
        {isDevelopment ? <DevelopmentDocuments key={question.id} documents={questionDocuments} highlightScope={questionHighlightKey} /> :
        <DocumentsPane key={question.id} documents={questionDocuments} initialDocumentId={initialDocumentId} stacked={useStackedDocuments} fitAll={fitAllDocuments} highlightScope={questionHighlightKey} />}
        </>}
        </>}
        {isInteractive && evaluation}
        {!isInteractive && timelineCompleted && !pendingNextState && !isMultipleChoice && engineState.currentQuestionIndex < data.questions.length - 1 ? <div className="session-question-next">{nextQuestionButton}</div> : null}
      </div>
    </main>
    </ClassroomDocuments.Provider>
  );
}

type TimelineInteraction = NonNullable<LearningSessionQuestion["timelineInteraction"]>;
type AssociationInteraction = NonNullable<LearningSessionQuestion["associationInteraction"]>;
type CausalChainInteraction = NonNullable<LearningSessionQuestion["causalChainInteraction"]>;

function SectionARubric({ columns, answered, startClosed }: {
  columns: readonly RubricColumn[]; answered: boolean; startClosed: boolean;
}) {
  // Le premier envoi replie la grille. Les relances respectent ensuite le choix de l’élève.
  const [choice, setChoice] = useState<{ answered: boolean; expanded: boolean } | null>(null);
  const expanded = choice?.answered === answered ? choice.expanded : !answered && !startClosed;
  return (
    <div className="section-a-rubric">
      <button type="button" aria-expanded={expanded} onClick={() => setChoice({ answered, expanded: !expanded })}>
        Grille d’évaluation
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      <div className="section-a-rubric-body" aria-hidden={!expanded}>
        <div>
          <table aria-label="Critères de réussite par pointage">
            <thead><tr>
              {columns.map(({ points }) => <th scope="col" key={points}>{points} {points > 1 ? "points" : "point"}</th>)}
            </tr></thead>
            <tbody><tr>
              {columns.map(({ points, criterion }) => <td key={points}>{criterion}</td>)}
            </tr></tbody>
          </table>
          {columns === changeWithTimeReference &&
            <p>Un repère de temps absent ou imprécis enlève un point, sans descendre sous zéro.</p>}
        </div>
      </div>
    </div>
  );
}

function SessionCompletionLink({ href, onPreview, compact = false }: { href: string; onPreview?: () => void; compact?: boolean }) {
  return <article className="message message-socrato local-session-summary" aria-label="Activité terminée">
    {!compact && <strong>Socrato</strong>}
    <h3><span aria-hidden="true">🌿</span> Ton bilan est prêt</h3>
    {!compact && <p>Bravo, tu as terminé l’activité. Tu peux maintenant consulter le bilan de ton travail.</p>}
    {onPreview
      ? <button type="button" className="socrato-next-question section-a-next" onClick={onPreview}>Consulter mon bilan</button>
      : <Link className="socrato-next-question section-a-next" href={href}>Consulter mon bilan</Link>}
  </article>;
}

type ObjectiveQuestionProps = {
  continuation: React.ReactNode;
  highlightScope: string;
  question: LearningSessionQuestion;
  operationLabel?: string;
  initialAttempts: number;
  initialHintLevel: number;
  onAttempt: (attemptNumber: number) => void;
  onHint: () => void;
  onComplete: (satisfactory: boolean | null, attemptNumber: number, missedFields?: string[]) => void;
};

type InteractiveFeedbackOutcome = "success" | "error" | "correction" | null;

function InteractiveFeedbackIcon({ success }: { success: boolean }) {
  return <span className={`interactive-feedback__icon interactive-feedback__icon--${success ? "success" : "error"}`} aria-hidden="true">{success ? <svg viewBox="0 0 48 48" fill="none"><path d="m12 25 8 8 17-19" /></svg> : "!"}</span>;
}

function InteractiveFeedback({ message, outcome, attempt }: { message: string; outcome: InteractiveFeedbackOutcome; attempt: number }) {
  return <div className={`interactive-feedback${outcome ? ` interactive-feedback--${outcome}` : ""}`} role="status" aria-live="polite" aria-atomic="true">
    {outcome ? <InteractiveFeedbackIcon key={`${attempt}-${outcome}`} success={outcome === "success"} /> : null}
    <div><strong>{outcome === "success" ? "Bonne réponse!" : outcome === "correction" ? "Correction à observer" : outcome === "error" ? "À corriger" : "Socrato"}</strong><p>{message}</p></div>
  </div>;
}

function InteractiveFooter({ message: feedback, outcome, attempt, continuation, children }: {
  message: string; outcome: InteractiveFeedbackOutcome; attempt: number;
  continuation: React.ReactNode; children: React.ReactNode;
}) {
  const row = useRef<HTMLElement>(null);
  const projection = useHistoryProjection();
  const ready = Boolean(continuation);
  useLayoutEffect(() => {
    if (outcome || ready) row.current?.scrollIntoView({ block: "nearest" });
  }, [outcome, ready, attempt]);

  return <footer ref={row} className="timeline-question__footer">
    {(!projection || outcome || feedback === unverifiableAnswer) && <InteractiveFeedback message={feedback} outcome={outcome} attempt={attempt} />}
    {continuation ?? children}
  </footer>;
}

type InteractiveAnswers = Record<string, string>;
type InteractiveResults = Record<string, "correct" | "incorrect">;

// Les couleurs représentent le dernier essai, même lorsque Socrato affiche le corrigé.
function useInteractiveAnswers(onEdit?: () => void) {
  const [values, setValues] = useState<InteractiveAnswers>({});
  const [results, setResults] = useState<InteractiveResults>({});

  function edit(change: InteractiveAnswers | ((current: InteractiveAnswers) => InteractiveAnswers)) {
    onEdit?.();
    const next = typeof change === "function" ? change(values) : change;
    setResults(current => Object.fromEntries(Object.entries(current).filter(([id]) => next[id] === values[id])));
    setValues(next);
  }

  function check(expected: InteractiveAnswers) {
    const checked: InteractiveResults = {};
    for (const id of Object.keys(expected)) checked[id] = values[id] === expected[id] ? "correct" : "incorrect";
    setResults(checked);
    return Object.values(checked).filter(value => value === "correct").length;
  }

  return { values, edit, check, results, reveal: setValues };
}

function ResultMark({ result }: { result?: InteractiveResults[string] }) {
  if (!result) return null;
  return <span className="classification-mark" role="img" aria-label={result === "correct" ? "Bonne réponse" : "Erreur"}>{result === "correct" ? "✓" : "!"}</span>;
}

// Le professeur anime la discussion. En projection, seule la validation explicite
// affiche le nombre de bonnes réponses et les placements restent modifiables.
function useInteractiveValidation(initialAttempts: number, onAttempt: ObjectiveQuestionProps["onAttempt"], onComplete: ObjectiveQuestionProps["onComplete"]) {
  const projected = !!useHistoryProjection();
  const [attempts, setAttempts] = useState(initialAttempts);
  const [completed, setCompleted] = useState(false);
  const [feedbackOutcome, setFeedbackOutcome] = useState<InteractiveFeedbackOutcome>(null);
  const clearScore = projected ? () => setFeedbackOutcome(null) : undefined;
  function validate(count: number, total: number, setFeedback: (text: string) => void) {
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    onAttempt(nextAttempt);
    const success = count === total;
    setFeedbackOutcome(success ? "success" : !projected && nextAttempt >= 2 ? "correction" : "error");
    if (projected) {
      setFeedback(correctAnswerCount(count, total));
      if (success) {
        setCompleted(true);
        onComplete(true, nextAttempt);
      }
    }
    return nextAttempt;
  }
  return { projected, attempts, completed, setCompleted, feedbackOutcome, setFeedbackOutcome, clearScore, validate };
}

function InteractiveCausalChainQuestion({ highlightScope, continuation, question, operationLabel, initialAttempts, initialHintLevel, onAttempt, onHint, onComplete }: ObjectiveQuestionProps) {
  const { projected, attempts, completed, setCompleted, feedbackOutcome, setFeedbackOutcome, clearScore, validate } =
    useInteractiveValidation(initialAttempts, onAttempt, onComplete);
  const interaction = question.causalChainInteraction as CausalChainInteraction;
  const { values: answers, edit: setAnswers, results, check, reveal } = useInteractiveAnswers(clearScore);
  const showHint = !projected && initialHintLevel > 0;
  const [feedback, setFeedback] = useState("Complète les six cases de gauche à droite.");
  const stepsToReview = interaction.steps.filter(step => results[step.id] === "incorrect").map(step => step.id);
  const answered = interaction.steps.filter(({ id }) => answers[id]?.trim()).length;

  function verify() {
    if (new Set(interaction.steps.map(step => step.id)).size !== interaction.steps.length
      || interaction.steps.some(step => !answers[step.id]?.trim() || !step.expectedAnswer.trim())) return setFeedback(unverifiableAnswer);
    // Garder la formulation de l’élève dès qu’elle est acceptée.
    const expected = Object.fromEntries(interaction.steps.map(step => {
      const answer = answers[step.id];
      return [step.id, matchesCausalChainAnswer(step, answer) ? answer : step.expectedAnswer];
    }));
    const correctCount = check(expected);
    const nextAttempt = validate(correctCount, interaction.steps.length, setFeedback);
    if (projected) return;
    if (correctCount === interaction.steps.length) { setCompleted(true); setFeedback("Bravo! Tu as identifié les six faits historiques."); onComplete(true, nextAttempt); return; }
    if (nextAttempt >= 2) { reveal(expected); setCompleted(true); setFeedback(`${correctAnswerCount(correctCount, interaction.steps.length, true)} Socrato a corrigé les cases en rouge.`); onComplete(false, nextAttempt, interaction.steps.filter(step => answers[step.id] !== expected[step.id]).map(step => step.id)); return; }
    setFeedback(`${correctAnswerCount(correctCount, interaction.steps.length)} ${sectionARetry(question.id)}`);
  }

  return <section className="causal-chain-question" aria-labelledby="causal-chain-title">
    <header className="timeline-question__header"><div><div className="association-question__meta"><p>Question {question.number} · Gouvernement responsable · Politique</p><OperationHelp operationId={question.primaryOperationId} label={operationLabel} /></div><h2 id="causal-chain-title"><QuestionTextHighlighter text={question.prompt} storageKey={`${highlightScope}:prompt`} /></h2><span>{answered} réponse{answered > 1 ? "s" : ""} sur {interaction.steps.length}</span></div></header>
    {showHint ? <p className="timeline-question__hint" role="status">{question.localHint}</p> : null}
    <div className="causal-chain-track">{interaction.steps.map((step, index) => <div className="causal-chain-link" key={step.id}><article data-result={results[step.id]}><span><ResultMark result={results[step.id]} />{step.date}</span><h3><QuestionTextHighlighter text={step.prompt} storageKey={`${highlightScope}:step:${step.id}`} /></h3>
      {completed ? <div className="causal-chain-answer">
        <strong>{results[step.id] === "correct" ? "Ta réponse" : "Réponse attendue"}</strong>
        {answers[step.id]}
      </div> : <label>
        <span>{step.placeholder}</span>
        <input value={answers[step.id] ?? ""} onChange={event => {
          setAnswers({ ...answers, [step.id]: event.target.value });
          setFeedbackOutcome(null);
          if (attempts) setFeedback("Vérifie de nouveau tes réponses quand tu as terminé.");
        }} placeholder="Écris ta réponse…" />
      </label>}
    </article>{index < interaction.steps.length - 1 ? <span className="causal-chain-arrow" aria-hidden="true">→</span> : null}</div>)}</div>
    {!projected && !completed && stepsToReview.length > 0 ? <aside className="causal-chain-socrato-help" role="status" aria-live="polite"><strong>Socrato</strong><p>{stepsToReview.length === interaction.steps.length ? "Reprends les six faits en t’aidant des dates." : "Tu as déjà identifié certains faits. Reprends seulement les cases indiquées."}</p><ul>{stepsToReview.map((stepId) => <li key={stepId}>{stepId === "gr-chain-1849-law" ? "Pour la loi de 1849, cherche les mots qui relient une indemnité aux Rébellions." : stepId === "gr-chain-instability" ? "Pour 1854–1864, nomme le problème politique créé par les changements fréquents de ministère." : stepId === "gr-chain-cause" ? "Demande-toi pourquoi un ministère perd l’appui nécessaire dans les deux sections." : `Relis la consigne « ${interaction.steps.find(({ id }) => id === stepId)?.prompt ?? "à corriger"} » et précise le fait historique demandé.`}</li>)}</ul><p>Tu peux corriger ces réponses, puis vérifier une deuxième fois.</p></aside> : null}
    <InteractiveFooter message={feedback} outcome={feedbackOutcome} attempt={attempts} continuation={continuation}>
      <button type="button" disabled={answered !== interaction.steps.length || completed} onClick={verify}>{completed ? "Réponse vérifiée" : attempts && !projected ? "Vérifier ma deuxième tentative" : "Vérifier mes réponses"}</button>
    </InteractiveFooter>
  </section>;
}

function isUrbanCityMap(id: string) {
  return id === "question:milieux-urbains:carte-villes";
}

function InteractiveAssociationQuestion({ highlightScope, question, documents, continuation, operationLabel, initialAttempts, initialHintLevel, onAttempt, onHint, onComplete }: ObjectiveQuestionProps & { documents: LearningSessionDocument[] }) {
  const { projected, attempts, completed, setCompleted, feedbackOutcome, setFeedbackOutcome, clearScore, validate } =
    useInteractiveValidation(initialAttempts, onAttempt, onComplete);
  const interaction = question.associationInteraction as AssociationInteraction;
  const hasDocumentItems = interaction.items.some(({ documentId }) => Boolean(documentId));
  const causeDocuments = interaction.causeDocuments ?? [];
  const causeTargets = interaction.causeTargets ?? [];
  const hasCauseLayer = causeDocuments.length > 0 && causeTargets.length > 0;
  const { values: assignments, edit: setAssignments, results, check, reveal } = useInteractiveAnswers(clearScore);
  const causes = useInteractiveAnswers(clearScore);
  const { values: causeAssignments, edit: setCauseAssignments } = causes;
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedCauseDocumentId, setSelectedCauseDocumentId] = useState<string | null>(null);
  const isIndustrialMap = question.id === "question:deuxieme-phase-d-industrialisation:carte-regions-industrielles";
  const isUrbanServices = question.id === "question:milieux-urbains:services-urbains";
  const isCityMap = isUrbanCityMap(question.id);
  const census = isCityMap ? documents.find(doc => doc.content.kind === "comparison_table") : undefined;
  const isQuebecMap = isIndustrialMap || isCityMap;
  const [feedback, setFeedback] = useState(() => {
    if (isCityMap) return question.instruction;
    if (isIndustrialMap) return "Clique sur une industrie, puis sur sa région.";
    if (causeDocuments.length) return `Commence par placer les ${interaction.items.length} mouvements sur les trajets en pointillés.`;
    if (isUrbanServices) return "Sélectionne une photo, puis le service correspondant.";
    if (hasDocumentItems) return "Sélectionne un document, puis le concept qu’il illustre.";
    return "Sélectionne un élément, puis l’emplacement auquel il correspond.";
  });
  const showHint = !projected && initialHintLevel > 0;
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [expandedCauseDocumentId, setExpandedCauseDocumentId] = useState<string | null>(null);
  const [causeDocumentImageZoom, setCauseDocumentImageZoom] = useState(1);
  const causeOpener = useRef<HTMLButtonElement | null>(null);
  const causeDocumentCloseButtonRef = useRef<HTMLButtonElement>(null);
  const projection = useHistoryProjection();
  function projectDocument(id: string | undefined) {
    if (!projection || !id) return false;
    const index = documents.findIndex(doc => doc.id === id);
    if (index < 0) return false;
    projection.open(projectionItems(documents.map((doc,i)=>({...doc,displayOrder:i+1})),highlightScope),index);
    return true;
  }
  const itemById = new Map(interaction.items.map((item) => [item.id, item]));
  const assignedItemIds = new Set(Object.values(assignments));
  const causeDocumentById = new Map(causeDocuments.map((document) => [document.documentId, document]));
  const learningDocumentById = new Map(documents.map((document) => [document.id, document]));
  const expandedCauseReference = causeDocuments.find(({ documentId }) => documentId === expandedCauseDocumentId);
  const expandedCauseDocumentBase = expandedCauseDocumentId ? learningDocumentById.get(expandedCauseDocumentId) : undefined;
  const expandedCauseDocument = expandedCauseDocumentBase && (expandedCauseReference || census?.id === expandedCauseDocumentId)
    ? { ...expandedCauseDocumentBase, displayOrder: expandedCauseReference?.number ?? 1 } : null;
  const hasImageTargets = interaction.targets.some(({ imageUrl }) => imageUrl);
  const hasImageItems = interaction.items.some(({ imageUrl }) => imageUrl);
  const hasMapLayout = Boolean(interaction.map);
  const useCompactDateLayout = !hasDocumentItems && !hasMapLayout && !hasImageTargets && interaction.targets.every(({ label, description }) => Boolean(label) && label === description);
  const hideTargetLabels = interaction.targets.every(({ label }) => !label);
  const hasDescriptiveTargetLabels = !useCompactDateLayout && interaction.targets.some(({ label }) => Boolean(label && !/^\d+$/.test(label)));
  const expandedItem = expandedItemId ? itemById.get(expandedItemId) : undefined;
  const expandedItemDocumentBase = expandedItem?.documentId ? learningDocumentById.get(expandedItem.documentId) : undefined;
  const expandedItemDocument = expandedItemDocumentBase && expandedItem
    ? { ...expandedItemDocumentBase, displayOrder: interaction.items.findIndex(({ id }) => id === expandedItem.id) + 1 }
    : null;

  useEffect(() => {
    if (!expandedItemId) return;
    function closeOnEscape(event: KeyboardEvent) { if (event.key === "Escape") setExpandedItemId(null); }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [expandedItemId]);

  useEffect(() => {
    if (!expandedCauseDocumentId) {
      causeOpener.current?.focus({ preventScroll: true });
      causeOpener.current = null;
      return;
    }
    causeDocumentCloseButtonRef.current?.focus();
    function closeOnEscape(event: KeyboardEvent) { if (event.key === "Escape") setExpandedCauseDocumentId(null); }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [expandedCauseDocumentId]);


  function assign(targetId: string, itemId = selectedItemId) {
    if (!itemId || !itemById.has(itemId) || completed) return;
    setAssignments((current) => ({ ...Object.fromEntries(Object.entries(current).filter(([, value]) => value !== itemId)), [targetId]: itemId }));
    setSelectedItemId(null);
    setFeedbackOutcome(null);
    if (isQuebecMap) {
      setFeedback(isCityMap ? "Clique sur une ville placée pour la retirer." : "Clique sur une industrie placée pour la retirer.");
      return;
    }
    setFeedback(hasCauseLayer ? "Mouvement placé. Continue avec les autres trajets, puis associe les documents-causes." : isUrbanServices ? "Photo placée. Poursuis tes associations." : hasDocumentItems ? `Document placé. Continue jusqu’à ce que les ${interaction.targets.length} concepts soient complétés.` : `Association placée. Continue jusqu’à ce que les ${interaction.targets.length} associations soient complétées.`);
  }
  function assignCause(targetId: string, documentId = selectedCauseDocumentId) {
    if (!documentId || !causeDocumentById.has(documentId) || completed) return;
    setCauseAssignments((current) => ({ ...Object.fromEntries(Object.entries(current).filter(([, value]) => value !== documentId)), [targetId]: documentId }));
    setSelectedCauseDocumentId(null);
    setFeedbackOutcome(null);
    setFeedback("Document-cause placé. Vérifie que son indice explique bien le mouvement associé.");
  }
  function beginDrag(event: ReactDragEvent<HTMLElement>, itemId: string) { event.dataTransfer.setData("text/plain", `movement:${itemId}`); setSelectedItemId(itemId); }
  function beginCauseDrag(event: ReactDragEvent<HTMLElement>, documentId: string) { event.dataTransfer.setData("text/plain", `cause:${documentId}`); setSelectedCauseDocumentId(documentId); }
  function droppedMovement(payload: string) { return payload.startsWith("movement:") ? payload.slice("movement:".length) : payload; }
  function verify() {
    const expected = Object.fromEntries(interaction.targets.map(target => [target.id, target.correctItemId]));
    const expectedCauses = Object.fromEntries(causeTargets.map(target => [target.id, target.correctDocumentId]));
    if (!checkPlacements(interaction.targets.map(t => t.id), interaction.items.map(item => item.id), expected, assignments)
      || ((causeTargets.length || causeDocuments.length) && !checkPlacements(causeTargets.map(t => t.id),
        causeDocuments.map(doc => doc.documentId), expectedCauses, causeAssignments))) return setFeedback(unverifiableAnswer);
    const correctMovementCount = check(expected);
    const correctCauseCount = causes.check(expectedCauses);
    const correctCount = correctMovementCount + correctCauseCount;
    const expectedCount = interaction.targets.length + causeTargets.length;
    const nextAttempt = validate(correctCount, expectedCount, setFeedback);
    if (projected) return;
    if (correctCount === expectedCount) { setCompleted(true); setFeedback(isCityMap ? "Bravo ! Tu as bien situé les quatre villes." : isIndustrialMap ? "Bravo ! Tu as associé les quatre industries aux bonnes régions." : hasCauseLayer ? `Bravo! Les ${interaction.items.length} mouvements et leurs ${causeDocuments.length} causes sont placés correctement.` : hasMapLayout ? `Bravo! Les ${interaction.targets.length} éléments sont placés dans la bonne zone de la carte.` : isUrbanServices ? "Bravo ! Les quatre photos sont associées au bon service." : hasDocumentItems ? `Bravo! Les ${interaction.targets.length} documents sont associés au bon concept.` : `Bravo! Les ${interaction.targets.length} éléments sont associés à la bonne description.`); onComplete(true, nextAttempt); return; }
    if (nextAttempt >= 2) { reveal(expected); causes.reveal(expectedCauses); setCompleted(true); setFeedback(`${correctAnswerCount(correctCount, expectedCount, true)} Socrato a corrigé les associations en rouge.`); onComplete(false, nextAttempt, [
        ...interaction.targets.filter(t => assignments[t.id] !== t.correctItemId).map(t => t.id),
        ...causeTargets.filter(t => causeAssignments[t.id] !== t.correctDocumentId).map(t => t.id),
      ]); return; }
    const movementNeedsReview = correctMovementCount < interaction.targets.length;
    const causeNeedsReview = correctCauseCount < causeTargets.length;
    if (isCityMap) {
      const hint = assignments["ville-a"] !== expected["ville-a"]
        ? "Quel repère se trouve sur la rivière des Outaouais, face à Ottawa ?"
        : assignments["ville-d"] !== expected["ville-d"]
          ? "Quelle ville de l’Estrie est située au sud du fleuve, près des États-Unis ?"
          : sectionARetry(question.id);
      setFeedback(correctAnswerCount(correctCount, expectedCount) + " " + hint);
      return;
    }
    if (isIndustrialMap) {
      const miningError = ["abitibi", "thetford"].some(id => assignments[id] !== expected[id]);
      const hint = miningError
        ? "Quel minerai fibreux extrait à Thetford Mines servait d’isolant ?"
        : sectionARetry(question.id);
      setFeedback(`${correctCount} sur 4. ${hint}`);
      return;
    }
    if (question.id === "question:premiere-phase-d-industrialisation:reseaux-ferroviaires-1900") {
      const hint = assignments["trace-rouge"] !== expected["trace-rouge"]
        ? "Quel tracé traverse les Prairies pour atteindre la côte du Pacifique ?"
        : sectionARetry(question.id);
      setFeedback(correctAnswerCount(correctCount, expectedCount) + " " + hint);
      return;
    }
    const reviewHint = hasCauseLayer && !movementNeedsReview
      ? "Les mouvements sont bien placés. Relis les documents-causes. Quel déplacement chacun permet-il d’expliquer ?"
      : hasCauseLayer && !causeNeedsReview
        ? "Les causes sont bien placées. Quelles régions les flèches à revoir relient-elles ?"
        : sectionARetry(question.id);
    const nextFeedback = correctAnswerCount(correctCount, expectedCount) + " " + reviewHint;
    setFeedback(nextFeedback);
  }

  function highlightDocumentText(document: LearningSessionDocument, text: string, part: string) {
    return <QuestionTextHighlighter text={text} storageKey={`${highlightScope}:document:${document.id}:${part}`} />;
  }

  function highlightDocumentExcerpt(document: LearningSessionDocument) {
    if (document.content.kind !== "historical_excerpt") return null;
    return highlightDocumentText(document, document.content.adapted ? document.content.excerpt : `« ${document.content.excerpt} »`, "excerpt");
  }

  function renderAssociationItem(item: AssociationInteraction["items"][number]) {
    const document = item.documentId ? learningDocumentById.get(item.documentId) : undefined;
    if (document) {
      const documentNumber = interaction.items.findIndex(({ id }) => id === item.id) + 1;
      const openItem = () => { setSelectedItemId(item.id); if (projectDocument(item.documentId)) return; setCauseDocumentImageZoom(1); setExpandedItemId(item.id); };
      return <DocumentCard className="association-document-choice" onOpen={openItem} key={item.id} draggable={!completed} onDragStart={(event) => beginDrag(event, item.id)}>
        <button className="association-document-select" type="button" aria-pressed={selectedItemId === item.id} onClick={(event) => { if ((event.target as HTMLElement).closest(".question-selectable-text")) return; openItem(); }}>
          <span className="association-document-choice__meta"><strong>Document {documentNumber}</strong><small>{document.dateLabel}</small></span>
          {document.content.kind === "historical_excerpt" ? <span className="association-document-choice__excerpt">{highlightDocumentExcerpt(document)}</span> : document.content.kind === "historical_image" ? <Image className="association-document-choice__image" src={document.content.localSrc} alt={document.content.alt} width={600} height={380} sizes="(max-width: 760px) 88vw, 42vw" draggable={false} unoptimized /> : null}
          <span className="association-document-choice__author">{document.authorLabel}</span>
        </button>
        <button className="association-document-expand" type="button" aria-label={`Agrandir le document ${documentNumber}`} onClick={openItem}><DocumentExpandIcon /> Agrandir</button>
      </DocumentCard>;
    }
    if (item.imageUrl) return <div className="association-image-choice" key={item.id} draggable={!completed} onDragStart={(event) => beginDrag(event, item.id)}><button className="association-image-select" type="button" aria-pressed={selectedItemId === item.id} onClick={() => setSelectedItemId(item.id)}><Image src={item.imageUrl} alt={item.imageAlt ?? item.label} width={460} height={350} sizes="(max-width: 620px) 44vw, 22vw" draggable={false} unoptimized /><span>{item.label}</span></button><button className="association-image-expand" type="button" aria-label={`Agrandir ${item.label}`} onClick={() => setExpandedItemId(item.id)}><DocumentExpandIcon /> Agrandir</button></div>;
    return <button key={item.id} type="button" draggable={!completed} aria-pressed={selectedItemId === item.id} onDragStart={(event) => beginDrag(event, item.id)} onClick={() => setSelectedItemId(item.id)}><span>{item.label}</span></button>;
  }

  const mapBoard = hasMapLayout && interaction.map ? <div className={`association-map-board${hasCauseLayer ? " migration-map-board" : ""}`}><Image className="association-map-image" src={interaction.map.imageUrl} alt={interaction.map.imageAlt} width={isQuebecMap ? 1200 : 1600} height={isQuebecMap ? 760 : 1220} unoptimized />{interaction.targets.map((target) => { const item = itemById.get(assignments[target.id]); const zone = target.zone; if (!zone) return null; return <article className={`association-map-zone association-map-zone--${target.id}`} key={target.id} style={{ left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.width}%`, height: `${zone.height}%` }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); assign(target.id, droppedMovement(event.dataTransfer.getData("text/plain"))); }}><span>{isQuebecMap ? <label htmlFor={target.id}>{target.label}</label> : target.label}</span>{item ? <button id={isQuebecMap ? target.id : undefined} className="association-map-date" aria-label={isQuebecMap ? [target.label, item.label, results[target.id] === "correct" ? "Bonne réponse" : results[target.id] ? completed ? "Corrigé par Socrato" : "À corriger" : "", completed ? "" : "Retirer"].filter(Boolean).join(", ") : undefined} data-result={results[target.id]} type="button" disabled={completed} onClick={() => {
      setAssignments(current => Object.fromEntries(Object.entries(current).filter(([key]) => key !== target.id)));
      if (isQuebecMap) {
        setFeedbackOutcome(null);
        setFeedback(isCityMap ? "Choisis une ville pour le repère libre." : "Choisis une industrie pour la case libre.");
      }
    }}><ResultMark result={results[target.id]} />{item.label}<small>{completed ? "" : "Retirer"}</small></button> : <button id={isQuebecMap ? target.id : undefined} className="association-map-drop" type="button" disabled={!selectedItemId || completed} aria-label={isQuebecMap ? target.description : hasCauseLayer ? `Emplacement : ${target.description}` : undefined} onClick={() => assign(target.id)}>{selectedItemId ? "Déposer ici" : hasCauseLayer ? "" : interaction.map?.dropLabel ?? "Date"}</button>}</article>; })}{causeTargets.map((target) => { const documentReference = causeDocumentById.get(causeAssignments[target.id]); const zone = target.zone; return <article className="migration-cause-target" key={target.id} style={{ left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.width}%`, height: `${zone.height}%` }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const payload = event.dataTransfer.getData("text/plain"); if (payload.startsWith("cause:")) assignCause(target.id, payload.slice("cause:".length)); }}><span>{target.label}</span><button type="button" data-result={causes.results[target.id]} disabled={completed || (!documentReference && !selectedCauseDocumentId)} aria-label={documentReference ? `Document ${documentReference.number} placé comme cause${completed ? "" : ", retirer"}${causes.results[target.id] === "correct" ? ", correct" : causes.results[target.id] ? ", erreur" : ""}` : "Déposer le numéro du document-cause"} onClick={() => documentReference ? setCauseAssignments((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== target.id))) : assignCause(target.id)}><ResultMark result={causes.results[target.id]} />{documentReference?.number ?? "?"}</button></article>; })}</div> : null;

  return <section className={`association-question${isUrbanServices ? " association-question--services" : ""}${isQuebecMap ? " industrial-regions" : ""}${question.id === "question:industrie-forestiere:association-bois-marches" ? " association-question--forestry-markets" : ""}${useCompactDateLayout ? " association-question--compact-dates association-question--date-timeline" : ""}${hasMapLayout ? " association-question--map" : ""}${hasDocumentItems ? " association-question--documents" : ""}`} aria-labelledby="association-question-title">
    <header className="timeline-question__header"><div><div className="association-question__meta"><p>Question {question.number}</p><OperationHelp operationId={question.primaryOperationId} label={operationLabel} /></div><h2 id="association-question-title"><QuestionTextHighlighter text={question.prompt} storageKey={`${highlightScope}:prompt`} /></h2>{hasDocumentItems && question.instruction && question.instruction !== question.prompt ? <p className="association-question__intro"><QuestionTextHighlighter text={question.instruction} storageKey={`${highlightScope}:instruction`} /></p> : null}</div></header>
    {showHint ? <p className="timeline-question__hint" role="status">{question.localHint}</p> : null}
    <section className={`association-pool${hasImageItems ? " association-pool--images" : ""}${hasDocumentItems ? " association-pool--documents" : ""}${hasCauseLayer ? " migration-movement-pool" : ""}`} aria-labelledby="association-pool-title">{hasCauseLayer ? <header className="migration-step-heading"><span>A</span><h3 id="association-pool-title">Place les mouvements migratoires</h3></header> : <h3 id="association-pool-title">{isQuebecMap ? `${isCityMap ? "Population des villes" : "Industries"} · ${assignedItemIds.size}/${interaction.items.length}` : hasDocumentItems ? "Documents à associer" : "Éléments à associer"}</h3>}
      {census?.content.kind === "comparison_table" ? <>
        <table className="city-census" aria-label={census.content.caption}>
          <thead><tr>{census.content.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead>
          <tbody>{census.content.rows.map(row => {
            const city = interaction.items.find(item => item.label === row.label);
            const placed = city && interaction.targets.find(target => assignments[target.id] === city.id);
            return <tr key={row.label}>
              <th scope="row">{city && !placed ? renderAssociationItem(city) : <span>{row.label} · {placed?.label}</span>}</th>
              <td>{row.value}</td><td>{"secondValue" in row ? row.secondValue : "—"}</td>
            </tr>;
          })}</tbody>
        </table>
        <button type="button" className="city-census-expand" aria-label="Agrandir le tableau des recensements du Canada" onClick={event => {
          if (projectDocument(census.id)) return;
          causeOpener.current = event.currentTarget;
          setExpandedCauseDocumentId(census.id);
        }}><DocumentExpandIcon /> Recensements du Canada</button>
      </> : <div>{interaction.items.filter(({ id }) => !assignedItemIds.has(id)).map(renderAssociationItem)}</div>}
    </section>
    {isQuebecMap || question.id === "question:politique-interieure-canadienne:carte-ordre-provinces-territoire" ? <div className="association-map-fit-stage">{mapBoard}</div> : mapBoard}
    {hasCauseLayer ? <section className="migration-document-bank" aria-labelledby="migration-document-bank-title"><header><div className="migration-step-heading"><span>B</span><h3 id="migration-document-bank-title">Associe les documents-causes</h3></div><p>Lis chaque document, puis déplace seulement son numéro dans un cercle « Cause ».</p></header><div>{causeDocuments.map((reference) => { const document = learningDocumentById.get(reference.documentId); if (!document) return null; const assigned = causeTargets.find(target => causeAssignments[target.id] === reference.documentId); const result = assigned && causes.results[assigned.id]; const expandDocument = (button: HTMLButtonElement | null) => { if (projectDocument(reference.documentId)) return; causeOpener.current = button; setCauseDocumentImageZoom(1); setExpandedCauseDocumentId(reference.documentId); }; return <DocumentCard onOpen={card => expandDocument(card.querySelector<HTMLButtonElement>(".migration-document-expand"))} className={`migration-document-card${assigned ? " migration-document-card--assigned" : ""}`} data-result={result} key={reference.documentId} onClick={(event) => { if ((event.target as HTMLElement).closest("button, details, a, .question-selectable-text")) return; expandDocument(event.currentTarget.querySelector<HTMLButtonElement>(".migration-document-expand")); }}><button className="migration-document-number" disabled={completed} type="button" draggable={!completed} aria-pressed={selectedCauseDocumentId === reference.documentId} aria-label={`Sélectionner le document ${reference.number} comme cause`} onDragStart={(event) => beginCauseDrag(event, reference.documentId)} onClick={() => setSelectedCauseDocumentId(reference.documentId)}>{reference.number}</button><div className="migration-document-card__content"><div><span><ResultMark result={result} />Document {reference.number}</span><small>{document.dateLabel}</small></div>{document.content.kind === "historical_excerpt" ? <blockquote>{highlightDocumentExcerpt(document)}</blockquote> : document.content.kind === "historical_image" ? <figure><Image src={document.content.localSrc} alt={document.content.alt} width={320} height={190} sizes="(max-width: 760px) 42vw, 250px" draggable={false} unoptimized /><figcaption>{highlightDocumentText(document, document.content.visibleCaption ?? document.content.description, document.content.visibleCaption ? "caption" : "description")}</figcaption></figure> : null}<div className="migration-document-card__actions"><button className="expand-document migration-document-expand" type="button" aria-haspopup="dialog" onClick={event => expandDocument(event.currentTarget)}><DocumentExpandIcon />Agrandir</button><details><summary>Source et droits</summary><p>{document.sourceLabel}</p><p>{document.rightsLabel}</p></details></div></div></DocumentCard>; })}</div></section> : null}
    <div className={`association-targets${hasImageTargets ? " association-targets--maps" : ""}${hideTargetLabels ? " association-targets--without-labels" : ""}${hasDescriptiveTargetLabels ? " association-targets--descriptive-labels" : ""}${useCompactDateLayout ? ` association-targets--date-timeline association-targets--count-${interaction.targets.length}` : ""}`} role={useCompactDateLayout ? "list" : undefined} aria-label={useCompactDateLayout ? "Ligne du temps de l’expansion territoriale du Canada" : undefined}>{interaction.targets.map((target, index) => {
      const item = itemById.get(assignments[target.id]);
      const assignedDocument = item?.documentId ? learningDocumentById.get(item.documentId) : undefined;
      const removeAssignedItem = () => setAssignments((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== target.id)));
      return <article data-result={results[target.id]} role={useCompactDateLayout ? "listitem" : undefined} key={target.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); assign(target.id, droppedMovement(event.dataTransfer.getData("text/plain"))); }}>
        <span>{target.label ?? index + 1}</span>
        {target.description !== target.label ? <p>{target.description}</p> : null}
        {target.imageUrl ? <Image className="association-target-image" src={target.imageUrl} alt={target.imageAlt ?? target.description} width={920} height={700} sizes="(max-width: 760px) 92vw, 44vw" unoptimized /> : null}
        {item ? assignedDocument ? <DocumentCard as="div" className="association-assigned-document" onOpen={() => { if (projectDocument(item.documentId)) return; setCauseDocumentImageZoom(1); setExpandedItemId(item.id); }}>
          <button className="association-assigned-document__preview" type="button" aria-label={`Agrandir ${item.label}`} onClick={(event) => { if ((event.target as HTMLElement).closest(".question-selectable-text")) return; if (projectDocument(item.documentId)) return; setCauseDocumentImageZoom(1); setExpandedItemId(item.id); }}>
            <span className="association-assigned-document__meta"><strong><ResultMark result={results[target.id]} />{item.label}</strong><small>{assignedDocument.dateLabel}</small></span>
            {assignedDocument.content.kind === "historical_excerpt" ? <span className="association-assigned-document__excerpt">{highlightDocumentExcerpt(assignedDocument)}</span> : assignedDocument.content.kind === "historical_image" ? <Image className="association-assigned-document__image" src={assignedDocument.content.localSrc} alt={assignedDocument.content.alt} width={460} height={270} sizes="(max-width: 800px) 80vw, 32vw" draggable={false} unoptimized /> : <span className="association-assigned-document__excerpt">{assignedDocument.title}</span>}
            {!isUrbanServices && <span className="association-assigned-document__source">{assignedDocument.sourceLabel}</span>}
          </button>
          {!completed ? <button className="association-assigned-document__remove" type="button" onClick={removeAssignedItem}>Retirer</button> : null}
        </DocumentCard> : <><button className={`association-assigned-item${item.imageUrl ? " association-assigned-item--image" : ""}`} type="button" disabled={completed} onClick={removeAssignedItem}>{item.imageUrl ? <Image src={item.imageUrl} alt={item.imageAlt ?? item.label} width={460} height={350} sizes="(max-width: 620px) 70vw, 22vw" draggable={false} unoptimized /> : null}<span><ResultMark result={results[target.id]} />{item.label}</span><small>{completed ? "" : "Retirer"}</small></button>{item.imageUrl ? <button className="association-placed-expand" type="button" aria-label={`Agrandir ${item.label}`} onClick={() => setExpandedItemId(item.id)}><DocumentExpandIcon /> Agrandir</button> : null}</> : <button type="button" disabled={!selectedItemId || completed} onClick={() => assign(target.id)}>{selectedItemId ? "Déposer ici" : "Choisis un élément"}</button>}
      </article>;
    })}</div>
    <InteractiveFooter message={feedback} outcome={feedbackOutcome} attempt={attempts} continuation={continuation}>
      <button type="button" disabled={Object.keys(assignments).length !== interaction.targets.length || (hasCauseLayer && Object.keys(causeAssignments).length !== causeTargets.length) || completed} onClick={verify}>{completed ? "Réponse vérifiée" : attempts && !projected ? "Vérifier ma deuxième tentative" : "Vérifier mes réponses"}</button>
    </InteractiveFooter>
    {expandedCauseDocument ? <div className="document-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExpandedCauseDocumentId(null); }}><section className="document-modal" role="dialog" aria-modal="true" aria-labelledby="expanded-document-title"><button ref={causeDocumentCloseButtonRef} type="button" className="close-document" onClick={() => setExpandedCauseDocumentId(null)} aria-label="Fermer la vue agrandie">×</button><DocumentContent document={expandedCauseDocument} highlightScope={highlightScope} expanded hideHeadingLabel imageZoom={causeDocumentImageZoom} onImageZoomChange={setCauseDocumentImageZoom} /></section></div> : null}
    {expandedItemDocument ? <div className="document-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExpandedItemId(null); }}><section className="document-modal" role="dialog" aria-modal="true" aria-labelledby="expanded-association-document-title"><button type="button" className="close-document" onClick={() => setExpandedItemId(null)} aria-label="Fermer la vue agrandie">×</button><div id="expanded-association-document-title" className="sr-only">{expandedItemDocument.title}</div><DocumentContent document={expandedItemDocument} highlightScope={highlightScope} expanded hideHeadingLabel imageZoom={causeDocumentImageZoom} onImageZoomChange={setCauseDocumentImageZoom} /></section></div> : expandedItem?.imageUrl ? <div className="association-image-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExpandedItemId(null); }}><section className="association-image-modal" role="dialog" aria-modal="true" aria-label={`${expandedItem.label} agrandie`}><button className="association-image-modal__close" type="button" onClick={() => setExpandedItemId(null)}>Fermer <span aria-hidden="true">×</span></button><div className="association-image-modal__image"><ZoomableDocumentImage src={expandedItem.imageUrl} alt={expandedItem.imageAlt ?? expandedItem.label} /></div><strong>{expandedItem.label}</strong></section></div> : null}
  </section>;
}

function InteractiveCompetencyCategorizationQuestion({ highlightScope, question, documents, continuation, operationLabel, initialAttempts, initialHintLevel, onAttempt, onHint, onComplete }: ObjectiveQuestionProps & { documents: OrderedDocument[] }) {
  const { projected, attempts, completed, setCompleted, feedbackOutcome, setFeedbackOutcome, clearScore, validate } =
    useInteractiveValidation(initialAttempts, onAttempt, onComplete);
  const interaction = question.associationInteraction as AssociationInteraction;
  const categories = interaction.categories ?? [];
  const documentMode = interaction.items.every(item => item.documentId);
  const { values: placements, edit: setPlacements, results, check, reveal } = useInteractiveAnswers(clearScore);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState(documentMode ? "Clique sur un numéro puis sur une case, ou glisse le numéro dans la case." : "Déplace chaque étiquette dans la bonne catégorie.");
  const showHint = !projected && initialHintLevel > 0;
  const itemById = new Map(interaction.items.map((item) => [item.id, item]));
  const unplacedItems = interaction.items.filter(({ id }) => !placements[id]);


  function place(itemId: string | null, categoryId: string) {
    if (!itemId || !itemById.has(itemId) || completed) return;
    setPlacements((current) => ({ ...current, [itemId]: categoryId }));
    setSelectedItemId(null);
    setFeedbackOutcome(null);
    setFeedback("Étiquette placée. Continue jusqu’à ce que toutes les étiquettes soient classées.");
  }

  function beginDrag(event: ReactDragEvent<HTMLElement>, itemId: string) {
    event.dataTransfer.setData("text/plain", itemId);
    setSelectedItemId(itemId);
  }

  function verify() {
    const keys = categories.flatMap(category => category.correctItemIds.map(id => [id, category.id]));
    const expected = Object.fromEntries(keys);
    if (keys.length !== interaction.items.length || !checkPlacements(interaction.items.map(item => item.id),
      categories.map(category => category.id), expected, placements, true)) return setFeedback(unverifiableAnswer);
    const correctCount = check(expected);
    const nextAttempt = validate(correctCount, interaction.items.length, setFeedback);
    if (projected) return;
    if (correctCount === interaction.items.length) {
      setCompleted(true);
      setFeedback(documentMode ? "Bravo! " + interaction.correction : interaction.tension ? "Bravo! Toutes les étiquettes sont classées correctement. Observe maintenant la zone de tension." : "Bravo! Toutes les étiquettes sont classées correctement.");
      onComplete(true, nextAttempt);
      return;
    }
    if (nextAttempt >= 2) {
      reveal(expected);
      setCompleted(true);
      setFeedback(documentMode ? correctAnswerCount(correctCount, interaction.items.length, true) + " Les documents en rouge ont été replacés dans la bonne phase." : `${correctCount} étiquette${correctCount > 1 ? "s" : ""} sur ${interaction.items.length} ${correctCount > 1 ? "étaient correctes" : "était correcte"}. Socrato a replacé les étiquettes en rouge.`);
      onComplete(false, nextAttempt, interaction.items.filter(item => placements[item.id] !== expected[item.id]).map(item => item.id));
      return;
    }
    setFeedback(correctAnswerCount(correctCount, interaction.items.length) + " " + sectionARetry(question.id));
  }

  const header = <header className="timeline-question__header"><div>
    <div className="association-question__meta"><p>Question {question.number}{!documentMode && " · Classement interactif"}</p><OperationHelp operationId={question.primaryOperationId} label={operationLabel} /></div>
    <h2 id="competency-categorization-title"><QuestionTextHighlighter text={question.prompt} storageKey={highlightScope + ":prompt"} /></h2>
    {!projected && !documentMode && <span>{Object.keys(placements).length} étiquette{Object.keys(placements).length > 1 ? "s" : ""} sur {interaction.items.length}</span>}
  </div></header>;

  if (documentMode) return <section className="association-question document-classification" aria-labelledby="competency-categorization-title">
    {header}
    <DocumentClassificationBoard interaction={interaction} documents={documents} highlightScope={highlightScope} results={results}
      completed={completed} placements={placements} onChange={next => {
        setPlacements(next);
        setFeedbackOutcome(null);
        setFeedback(Object.keys(next).length === interaction.items.length
          ? "Pour échanger deux documents, choisis un numéro en haut, puis la case de l’autre document."
          : "Place deux documents par phase. Clique sur une case remplie pour retirer son document.");
      }} />
    <InteractiveFooter message={feedback} outcome={feedbackOutcome} attempt={attempts} continuation={continuation}>
      <button type="button" disabled={Object.keys(placements).length !== interaction.items.length || completed} onClick={verify}>
        {attempts && !projected ? "Vérifier ma deuxième tentative" : "Vérifier mes réponses"}
      </button>
    </InteractiveFooter>
  </section>;

  return <section className="association-question competency-categorization" aria-labelledby="competency-categorization-title">
    {header}
    {showHint ? <p className="timeline-question__hint" role="status">{question.localHint}</p> : null}
    <section className="association-pool competency-pool" aria-labelledby="competency-pool-title"><h3 id="competency-pool-title">Étiquettes à classer</h3>{!projected && <p>Sélectionne une étiquette ou fais-la glisser dans la bonne colonne.</p>}<div>{unplacedItems.map((item) => <button key={item.id} type="button" draggable={!completed} aria-pressed={selectedItemId === item.id} onDragStart={(event) => beginDrag(event, item.id)} onClick={() => setSelectedItemId(item.id)}>{item.label}</button>)}</div>{unplacedItems.length === 0 ? <strong className="competency-pool__empty">Toutes les étiquettes sont placées.</strong> : null}</section>
    <div className={interaction.chronologicalAnchor ? "chronology-classification-scroll" : undefined}><div className={`competency-classification-table${interaction.chronologicalAnchor ? " competency-classification-table--chronology" : ""}`} role="table" aria-label="Tableau de classement des étiquettes">{categories.map((category) => {
      const placedItems = interaction.items.filter(({ id }) => placements[id] === category.id);
      return <section className="competency-category" role="rowgroup" key={category.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); place(event.dataTransfer.getData("text/plain"), category.id); }}>
        <header role="columnheader">{!interaction.chronologicalAnchor && category.articleLabel ? <span>{category.articleLabel}</span> : null}<h3>{category.label}</h3><p>{category.description}</p></header>
        <div className="competency-category__dropzone" role="cell" aria-label={`Étiquettes classées sous ${category.label}`}>
          {placedItems.map((item) => <button key={item.id} data-result={results[item.id]} type="button" disabled={completed} onClick={() => setPlacements((current) => Object.fromEntries(Object.entries(current).filter(([itemId]) => itemId !== item.id)))}><ResultMark result={results[item.id]} />{item.label}<small>{completed ? "" : "Retirer"}</small></button>)}
          {placedItems.length === 0 ? <p>Aucune étiquette placée.</p> : null}
          <button className="competency-category__place" type="button" disabled={!selectedItemId || completed} onClick={() => place(selectedItemId, category.id)}>{selectedItemId ? `Déposer « ${itemById.get(selectedItemId)?.label ?? "cette étiquette"} » ici` : "Choisis d’abord une étiquette"}</button>
        </div>
      </section>;
    })}{interaction.chronologicalAnchor ? <div className="chronology-classification-anchor" role="rowgroup"><div role="cell"><strong>{interaction.chronologicalAnchor.year}</strong><span>{interaction.chronologicalAnchor.label}</span></div></div> : null}</div></div>
    {!projected && completed && interaction.correction ? <aside className="competency-tension competency-tension--revealed"><h3>Corrigé</h3><p>{interaction.correction}</p></aside> : null}
    {!projected && interaction.tension ? <aside className={`competency-tension${completed ? " competency-tension--revealed" : ""}`}><span>À expliquer après le classement</span><h3>{interaction.tension.title}</h3><p><strong>{interaction.tension.prompt}</strong></p>{completed ? <p>{interaction.tension.explanation}</p> : <p>L’explication apparaîtra lorsque le tableau aura été vérifié.</p>}</aside> : null}
    <InteractiveFooter message={feedback} outcome={feedbackOutcome} attempt={attempts} continuation={continuation}>
      <button type="button" disabled={Object.keys(placements).length !== interaction.items.length || completed} onClick={verify}>{completed ? "Classement vérifié" : attempts && !projected ? "Vérifier ma deuxième tentative" : "Vérifier le tableau"}</button>
    </InteractiveFooter>
  </section>;
}

function MapAnswerDialog({ imageUrl, imageAlt, title, completed, onClose, onChoose }: { imageUrl: string; imageAlt: string; title: string; completed: boolean; onClose: () => void; onChoose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement as HTMLElement | null;
    dialog?.showModal();
    return () => { dialog?.close(); previousFocus?.focus(); };
  }, []);
  return <dialog ref={dialogRef} className="map-answer-dialog" aria-label={`${title} agrandie`} onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <header><h2>{title}</h2><button type="button" autoFocus onClick={onClose}>Fermer ×</button></header>
    <div className="map-answer-dialog__image"><ZoomableDocumentImage src={imageUrl} alt={imageAlt} width={4096} height={3366} /></div>
    <footer><button type="button" disabled={completed} onClick={onChoose}>Choisir cette carte</button></footer>
  </dialog>;
}

function timelineImagePosition(entryId: string) {
  const focalPoints: Record<string, string> = {
    "timeline-entry-1": "center 78%",
    "timeline-entry-2": "center 29%",
    "timeline-entry-5": "center 72%",
    "timeline-entry-6": "center 24%",
    "responsible-timeline-entry-3": "center 18%",
    "responsible-timeline-entry-4": "center 20%",
    "transversal-federal-timeline-bagot": "center 19%",
    "transversal-federal-timeline-indian-act": "center 14%",
    "transversal-federal-timeline-riel": "center 24%",
  };

  return focalPoints[entryId] ?? "center center";
}

function TimelineEntryVisual({ entry, width, height }: { entry: TimelineInteraction["entries"][number]; width: number; height: number }) {
  const sources = entry.imageUrls?.length ? entry.imageUrls : entry.imageUrl ? [entry.imageUrl] : [];
  if (!sources.length) return null;
  if (sources.length === 1) return <Image src={sources[0]} alt={entry.imageAlt ?? ""} width={width} height={height} draggable={false} unoptimized style={{ objectPosition: timelineImagePosition(entry.id) }} />;
  return <div className="timeline-entry-image-pair" role="img" aria-label={entry.imageAlt} style={{ gridTemplateColumns: `repeat(${sources.length}, minmax(0, 1fr))` }}>{sources.map((source) => <Image key={source} src={source} alt="" width={Math.round(width / sources.length)} height={height} draggable={false} unoptimized />)}</div>;
}

function InteractiveTimelineQuestion({ highlightScope, question, continuation, operationLabel, initialAttempts, initialHintLevel, onAttempt, onHint, onComplete, classroomMode = false }: ObjectiveQuestionProps & { classroomMode?: boolean }) {
  const { projected, attempts, completed, setCompleted, feedbackOutcome, setFeedbackOutcome, clearScore, validate } =
    useInteractiveValidation(initialAttempts, onAttempt, onComplete);
  const interaction = question.timelineInteraction as TimelineInteraction;
  const shuffledEntries = useMemo(() => {
    const order = interaction.entries.length === 7 ? [2, 6, 0, 4, 1, 5, 3] : [2, 5, 0, 4, 1, 3];
    return order.flatMap((index) => interaction.entries[index] ? [interaction.entries[index]] : []);
  }, [interaction.entries]);
  const { values: assignments, edit: setAssignments, results, check, reveal } = useInteractiveAnswers(clearScore);
  const expected = Object.fromEntries(interaction.entries.map(entry => [entry.date, entry.id]));
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("Sélectionne une carte, puis choisis sa date.");
  const showHint = !projected && initialHintLevel > 0;

  const assignedEntryIds = new Set(Object.values(assignments));
  const entryById = new Map(interaction.entries.map((entry) => [entry.id, entry]));
  const placedCount = Object.keys(assignments).length;

  function assignSelectedTo(date: string) {
    if (!selectedEntryId || completed) return;
    setAssignments((current) => {
      const withoutSelected = Object.fromEntries(Object.entries(current).filter(([, entryId]) => entryId !== selectedEntryId));
      return { ...withoutSelected, [date]: selectedEntryId };
    });
    setSelectedEntryId(null);
    setFeedbackOutcome(null);
    setFeedback(`Carte placée. Continue jusqu’à ce que les ${interaction.dates.length} dates soient complétées.`);
  }

  function beginDrag(event: ReactDragEvent<HTMLElement>, entryId: string) {
    if (completed) return;
    event.dataTransfer.setData("text/plain", entryId);
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setDragImage(event.currentTarget, Math.round(event.currentTarget.clientWidth / 2), 28);
    setSelectedEntryId(entryId);
  }

  function dropOnDate(event: ReactDragEvent<HTMLDivElement>, date: string) {
    event.preventDefault();
    const entryId = event.dataTransfer.getData("text/plain");
    if (!entryId || !entryById.has(entryId) || completed) return;
    setSelectedEntryId(null);
    setAssignments((current) => {
      const withoutDragged = Object.fromEntries(Object.entries(current).filter(([, currentEntryId]) => currentEntryId !== entryId));
      return { ...withoutDragged, [date]: entryId };
    });
    setFeedbackOutcome(null);
    setFeedback(`Carte placée. Continue jusqu’à ce que les ${interaction.dates.length} dates soient complétées.`);
  }

  function verifyTimeline() {
    if (placedCount !== interaction.dates.length || completed) return;
    if (!checkPlacements(interaction.dates, interaction.entries.map(entry => entry.id), expected, assignments)) return setFeedback(unverifiableAnswer);
    const correctCount = check(expected);
    const nextAttempt = validate(correctCount, interaction.dates.length, setFeedback);
    if (projected) return;
    if (correctCount === interaction.dates.length) {
      setCompleted(true);
      setFeedback(`Bravo! Les ${interaction.dates.length} événements sont placés dans le bon ordre chronologique.`);
      onComplete(true, nextAttempt);
      return;
    }
    if (nextAttempt >= 2) {
      reveal(expected);
      setCompleted(true);
      setFeedback(`${correctAnswerCount(correctCount, interaction.dates.length, true)} Socrato a replacé les cartes en rouge à la bonne date.`);
      onComplete(false, nextAttempt, interaction.entries.filter(entry => assignments[entry.date] !== entry.id).map(entry => entry.id));
      return;
    }
    setFeedback(`${correctAnswerCount(correctCount, interaction.dates.length)} ${sectionARetry(question.id)}`);
  }

  function revealTimelineAnswer() {
    setFeedbackOutcome("correction");
    setAssignments(expected);
    setCompleted(true);
    setFeedback(`Voici la réponse attendue. Les ${interaction.dates.length} événements sont maintenant placés dans le bon ordre chronologique.`);
  }

  return <section className="timeline-question" data-slot-count={interaction.dates.length} aria-labelledby="timeline-question-title">
    <header className="timeline-question__header"><div>
      <div className="association-question__meta"><p>Question {question.number}</p><OperationHelp operationId={question.primaryOperationId} label={operationLabel} /></div>
      <h2 id="timeline-question-title"><QuestionTextHighlighter text={projected ? "Associe chaque événement à la bonne date." : question.prompt} storageKey={`${highlightScope}:prompt`} /></h2>
      {!projected && <span><QuestionTextHighlighter text={question.instruction} storageKey={`${highlightScope}:instruction`} /></span>}
    </div></header>
    {showHint ? <p className="timeline-question__hint" role="status">{question.localHint}</p> : null}
    <div className="timeline-question__dates" aria-label="Dates de la ligne du temps">{interaction.dates.map((date) => {
      const entry = entryById.get(assignments[date]);
      return <div key={date} className={`timeline-date-slot${entry ? " is-filled" : ""}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropOnDate(event, date)}>
        <strong>{date}</strong><span className="timeline-date-marker" aria-hidden="true" />
        {entry ? <article className="timeline-placed-card" data-result={results[date]} draggable={!completed} onDragStart={(event) => beginDrag(event, entry.id)}><ResultMark result={results[date]} /><TimelineEntryVisual entry={entry} width={360} height={150} />{!completed ? <button className="timeline-placed-card__remove" type="button" aria-label={`Retirer la carte « ${entry.title} »`} title="Retirer cette carte" onClick={() => setAssignments((current) => Object.fromEntries(Object.entries(current).filter(([slotDate]) => slotDate !== date)))}>×</button> : null}<div className="timeline-placed-card__content"><h3>{entry.title}</h3></div></article> : <button type="button" className="timeline-empty-slot" disabled={!selectedEntryId || completed} onClick={() => assignSelectedTo(date)}>{selectedEntryId ? `Placer ici sous ${date}` : "Choisis d’abord une carte"}</button>}
      </div>;
    })}</div>
    <section className="timeline-card-pool" aria-label={projected ? "Cartes à placer" : undefined} aria-labelledby={projected ? undefined : "timeline-cards-title"}>{!projected && <header><div><h2 id="timeline-cards-title">Cartes à placer</h2><p>{interaction.entries.length - assignedEntryIds.size} restante{interaction.entries.length - assignedEntryIds.size > 1 ? "s" : ""}</p></div><span>Sélectionne ou fais glisser une carte</span></header>}<div>{shuffledEntries.filter(({ id }) => !assignedEntryIds.has(id)).map((entry) => <button key={entry.id} type="button" draggable={!completed} aria-pressed={selectedEntryId === entry.id} onDragStart={(event) => beginDrag(event, entry.id)} onClick={() => setSelectedEntryId(entry.id)}><TimelineEntryVisual entry={entry} width={320} height={190} /><span><strong>{entry.title}</strong></span></button>)}</div></section>
    <InteractiveFooter message={feedback} outcome={feedbackOutcome} attempt={attempts} continuation={continuation}>
      <div className="timeline-question__actions">
        {classroomMode && !completed && question.id !== "question:gouvernement-responsable:timeline-001" ? (
          <button type="button" className="timeline-reveal-answer" onClick={revealTimelineAnswer}>Afficher la réponse</button>
        ) : null}
        <button type="button" disabled={placedCount !== interaction.dates.length || completed} onClick={verifyTimeline}>
          {completed ? "Réponse vérifiée" : projected || attempts === 0 ? "Vérifier mes réponses" : "Vérifier ma deuxième tentative"}
        </button>
      </div>
    </InteractiveFooter>
  </section>;
}

type OrderedDocument = LearningSessionDocument & { displayOrder: number };

function DocumentClassificationBoard({ interaction, documents, highlightScope, completed, placements, results, onChange }: {
  results: InteractiveResults;
  interaction: AssociationInteraction;
  documents: OrderedDocument[];
  highlightScope: string;
  completed: boolean;
  placements: Record<string, string>;
  onChange: (placements: Record<string, string>) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [slotByItem, setSlotByItem] = useState<Record<string, number>>({});
  const [dragging, setDragging] = useState<{ id: string; x: number; y: number } | null>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);
  const moved = useRef(false);
  const [expanded, setExpanded] = useState<OrderedDocument | null>(null);
  const [zoom, setZoom] = useState(1);
  const dialog = useRef<HTMLDialogElement>(null);
  const categories = interaction.categories ?? [];
  const byId = new Map(documents.map(doc => [doc.id, doc]));

  function assign(itemId: string | null, category: string, index: number, occupant?: string) {
    if (completed || (itemId !== null && !interaction.items.some(item => item.id === itemId))) return;
    setSelected(null);
    const next = { ...placements };
    if (occupant) {
      if (itemId && placements[itemId]) next[occupant] = placements[itemId];
      else delete next[occupant];
    }
    if (itemId) next[itemId] = category;
    const slots = { ...slotByItem };
    if (occupant) {
      if (itemId && placements[itemId]) slots[occupant] = slots[itemId];
      else delete slots[occupant];
    }
    if (itemId) slots[itemId] = index;
    setSlotByItem(slots);
    onChange(next);
  }

  function handleDocument(id: string | undefined, click: () => void) {
    return {
      onClick(event: React.MouseEvent) {
        if (!moved.current || event.detail === 0) click();
        moved.current = false;
      },
      onPointerDown(event: React.PointerEvent<HTMLButtonElement>) {
        if (!event.isPrimary || event.button !== 0 || completed) return;
        moved.current = false;
        if (!id) return;
        dragStart.current = { x: event.clientX, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      },
      onPointerMove(event: React.PointerEvent<HTMLButtonElement>) {
        const start = dragStart.current;
        if (!id || !start || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
        if (!moved.current && Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5) return;
        moved.current = true;
        setDragging({ id, x: event.clientX, y: event.clientY });
      },
      onPointerUp(event: React.PointerEvent<HTMLButtonElement>) {
        if (!event.isPrimary) return;
        const start = dragStart.current;
        dragStart.current = null;
        setDragging(null);
        if (!id || !start || Math.hypot(event.clientX - start.x, event.clientY - start.y) < 5) return;
        moved.current = true;
        const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>("[data-classification-slot]");
        if (slot?.dataset.category) assign(id, slot.dataset.category, Number(slot.dataset.classificationSlot), slot.dataset.occupant);
      },
      onLostPointerCapture() {
        dragStart.current = null;
        setDragging(null);
      },
    };
  }

  const projection = useHistoryProjection();
  function enlarge(doc: OrderedDocument) {
    // Avant la correction, une référence datée donnerait la réponse.
    const forReading = (source: OrderedDocument) => completed ? source : {
      ...source, dateLabel: undefined, sourceUrls: [],
      sourceLabel: source.title + ". Référence datée disponible après la correction.",
    };
    if (projection) {
      const items = projectionItems(documents.map(forReading),highlightScope);
      projection.open(items,documents.findIndex(item=>item.id===doc.id));
      return;
    }
    setZoom(1);
    setExpanded(forReading(doc));
    dialog.current?.showModal();
  }

  return <>
    <div className="classification-documents">
      {interaction.items.map(item => {
        const doc = byId.get(item.documentId!);
        if (!doc) return null;
        const content = doc.content;
        const { highlightText } = documentPresentation(doc, highlightScope);
        const phase = categories.find(category => category.id === placements[item.id]);
        const result = results[item.id];
        return <DocumentCard key={item.id} onOpen={() => enlarge(doc)} data-dossier-document="" data-selected={!completed && selected === item.id} data-placed={!!phase} data-result={result}>
          <header>
            <button type="button" className="classification-label" disabled={completed}
              aria-pressed={!completed && selected === item.id}
              {...handleDocument(item.id, () => setSelected(selected === item.id ? null : item.id))}>
              <ResultMark result={result} />{item.label}
              {result && <span className="sr-only">{result === "correct" ? " bien classé" : completed ? " replacé par Socrato" : " à corriger"}</span>}
            </button>
            <button type="button" className="classification-expand" aria-label={"Agrandir le document " + doc.displayOrder} aria-haspopup="dialog" onClick={() => enlarge(doc)}><DocumentExpandIcon /> Agrandir</button>
          </header>
          {content.kind === "historical_image" ? <ClassificationFigure
            content={content} title={doc.title} caption={highlightText(content.visibleCaption ?? doc.title, "caption")} onOpen={() => enlarge(doc)}
          /> : <div className="classification-excerpt"><WrittenDocument document={doc} highlightScope={highlightScope} /></div>}
          <small>{doc.authorLabel ?? doc.institutionLabel}{completed && doc.dateLabel ? " · " + doc.dateLabel : ""}</small>
        </DocumentCard>;
      })}
    </div>
    <div className="classification-phases">
      {categories.map(category => {
        const members = interaction.items.filter(item => placements[item.id] === category.id);
        return <section key={category.id} aria-label={category.label}>
          <h3>{category.label} <span>{category.articleLabel}</span></h3>
          <div>{Array.from({ length: category.correctItemIds.length }, (_, index) => {
            const member = completed ? members[index] : members.find(item => slotByItem[item.id] === index);
            const result = member && results[member.id];
            const verdict = !result ? "" : result === "correct" ? " · bien classé" : completed ? " · replacé par Socrato" : " · à corriger";
            return <button key={index} type="button" disabled={completed} data-filled={!!member} data-result={result}
              aria-label={category.label + " · " + (member?.label ?? "Case " + (index + 1)) + verdict}
              data-classification-slot={index} data-category={category.id} data-occupant={member?.id}
              {...handleDocument(member?.id, () => assign(selected, category.id, index, member?.id))}>
              {member ? <><ResultMark result={result} />{member.label}{!completed && !result && <span aria-hidden="true"> ×</span>}</> : selected ? "Déposer ici" : "Dépose un document"}
            </button>;
          })}</div>
        </section>;
      })}
    </div>
    {dragging && <span className="classification-label classification-drag" aria-hidden="true" style={{ left: dragging.x, top: dragging.y }}>
      {interaction.items.find(item => item.id === dragging.id)?.label}
    </span>}
    <dialog ref={dialog} className="document-modal classification-modal" aria-labelledby="expanded-document-title"
      onClose={() => setExpanded(null)} onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <button type="button" className="close-document" aria-label="Fermer la vue agrandie" onClick={() => dialog.current?.close()}>×</button>
      {expanded && <DocumentContent document={expanded} expanded highlightScope={highlightScope} imageZoom={zoom} onImageZoomChange={setZoom} />}
    </dialog>
  </>;
}

// Les rangées se partagent la hauteur disponible selon le contenu réel des cartes.
// Resserrer les marges avant de réduire uniformément les extraits et les légendes.
function fitDocumentReading(list: HTMLElement) {
  list.removeAttribute("data-compact");
  list.style.removeProperty("--document-size");
  list.style.removeProperty("--document-scale");
  if (!window.matchMedia("(min-width: 720px)").matches) return;

  // Une rangée peut tenir dans la grille et pourtant couper son tableau ou sa source.
  const boxes = [list, ...list.querySelectorAll<HTMLElement>(
    ".stacked-document, .document-content-group, .population-table-wrap, .document-visual-viewport"
  )];
  const fits = () => boxes.every(box =>
    box.scrollHeight <= box.clientHeight + 1 && box.scrollWidth <= box.clientWidth + 1
  );
  if (fits()) return;
  list.setAttribute("data-compact", "");
  if (fits()) return;

  const size = largestReadingSize(px => {
    list.style.setProperty("--document-size", `${px}px`);
    return fits();
  });
  list.style.setProperty("--document-size", `${size}px`);

  // Sur une fenêtre très courte, les en-têtes et les marges occupent aussi de la place.
  if (!fits()) {
    for (let percent = 95; percent >= 50; percent -= 5) {
      list.style.setProperty("--document-scale", String(percent / 100));
      if (fits()) break;
    }
  }
}

// Une photo horizontale peut utiliser la hauteur libre sans réduire la police
// des autres documents. Ne pas élargir la colonne si la légende ne tient plus.
function fitLandscapePhotos(images: HTMLImageElement[]) {
  if (!window.matchMedia("(min-width: 720px)").matches) return;
  for (const image of images) {
    const figure = image.closest("figure");
    const caption = figure?.querySelector("figcaption");
    if (!figure || !caption || !figure.clientWidth) continue;
    const viewport = figure.parentElement;
    if (!viewport) continue;
    const height = viewport.clientHeight;
    const target = Math.min(figure.clientWidth * .62, (height - 14) * image.naturalWidth / image.naturalHeight);
    const initial = image.clientWidth;
    for (let width = Math.floor(target); width > initial; width -= 24) {
      figure.style.setProperty("--image-column", width + "px");
      if (figure.clientHeight <= height && caption.scrollHeight <= caption.clientHeight + 1
        && caption.scrollWidth <= caption.clientWidth + 1) break;
      figure.style.removeProperty("--image-column");
    }
  }
}

function DocumentsPane({ documents, initialDocumentId, stacked = false, fitAll = false, highlightScope }: { documents: OrderedDocument[]; initialDocumentId: string | null; stacked?: boolean; fitAll?: boolean; highlightScope?: string }) {
  const projection = useHistoryProjection();
  const [selectedId, setSelectedId] = useState(initialDocumentId);
  const [consultedIds, setConsultedIds] = useState(() => new Set(initialDocumentId ? [initialDocumentId] : []));
  const [expanded, setExpanded] = useState(false);
  const [imageZoom, setImageZoom] = useState(1);
  const [visibleViewport, setVisibleViewport] = useState<{ left: number; top: number; width: number; height: number } | null>(null);
  useEffect(() => {
    if (!expanded) return;
    const viewport = window.visualViewport;
    if (!viewport) return;
    const update = () => setVisibleViewport({ left: viewport.offsetLeft, top: viewport.offsetTop, width: viewport.width, height: viewport.height });
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
    };
  }, [expanded]);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const expandOpener = useRef<HTMLButtonElement | null>(null);
  const thumbnailRefs = useRef(new Map<string, HTMLButtonElement>());
  const stackedListRef = useRef<HTMLDivElement>(null);
  const selected = documents.find(({ id }) => id === selectedId) ?? documents[0];

  useLayoutEffect(() => {
    const list = stackedListRef.current;
    if (!stacked || !list) return;
    const fitDocuments = () => {
      if (fitAll && list.clientHeight) {
        list.style.setProperty("grid-template-columns", "minmax(0, 1fr)", "important");
        const imageFitWeight = Number.parseFloat(window.getComputedStyle(list).getPropertyValue("--document-image-fit-weight")) || 220;
        const landscapes: HTMLImageElement[] = [];
        const weights = documents.map((document, index) => {
          if (document.content.kind === "historical_excerpt") {
            const length = document.content.excerpt.length + (document.content.contextNote?.length ?? 0) + (document.content.vocabularyNote?.length ?? 0);
            return 100 + length * 119 / Math.max(1, list.clientWidth);
          }
          if (document.content.kind === "historical_image") {
            const captionLength = (document.content.visibleCaption ?? document.title).length + (document.content.visibleCaptionNote?.length ?? 0);
            const image = list.children[index]?.querySelector<HTMLImageElement>(".historical-document-image");
            const landscape = image && image.naturalWidth > image.naturalHeight;
            image?.closest("figure")?.style.removeProperty("--image-column");
            if (landscape) landscapes.push(image);
            return imageFitWeight * (landscape ? 1.25 : 1) + captionLength / 6;
          }
          if (document.content.kind === "comparison_table" || document.content.kind === "population_table") {
            // Reserve more of the stack for long tables before fitting the text.
            const extraRows = Math.max(0, document.content.rows.length - 5);
            return 220 + extraRows * (documents.length >= 4 ? 65 : 24);
          }
          return 220;
        });
        const rows = documents.map(({ content }, index) => {
          const minimum = content.kind === "historical_comparison_chart" ? "min-content" : "max-content";
          return `minmax(${minimum}, ${weights[index]}fr)`;
        });
        list.style.setProperty("grid-template-rows", rows.join(" "), "important");
        fitDocumentReading(list);
        fitLandscapePhotos(landscapes);
        return;
      }

      list.querySelectorAll<HTMLElement>(".document-content-compact .student-political-structure").forEach((diagram) => {
        const group = diagram.closest<HTMLElement>(".document-content-group");
        const heading = group?.querySelector<HTMLElement>("h3");
        const identification = group?.querySelector<HTMLElement>(".document-identification");
        if (!group) return;
        diagram.style.setProperty("zoom", "1");
        const availableHeight = group.clientHeight - (heading?.offsetHeight ?? 0) - (identification?.offsetHeight ?? 0) - 8;
        const scale = Math.min(1, Math.max(0.35, availableHeight / diagram.scrollHeight));
        diagram.style.setProperty("zoom", scale.toFixed(3));
      });
    };
    fitDocuments();
    const observer = new ResizeObserver(fitDocuments);
    observer.observe(list);
    list.addEventListener("load", fitDocuments, true);
    window.document.fonts.addEventListener("loadingdone", fitDocuments);
    return () => {
      list.removeEventListener("load", fitDocuments, true);
      window.document.fonts.removeEventListener("loadingdone", fitDocuments);
      observer.disconnect();
    };
  }, [documents, stacked, fitAll]);

  const closeExpandedDocument = useCallback(() => {
    const scrollPosition = window.scrollY;
    const opener = expandOpener.current ?? thumbnailRefs.current.get(selected?.id ?? "");
    expandOpener.current = null;
    setExpanded(false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: scrollPosition, behavior: "auto" });
      opener?.focus({ preventScroll: true });
    });
  }, [selected?.id]);

  useEffect(() => {
    if (!expanded) return;
    closeButtonRef.current?.focus({ preventScroll: true });
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") closeExpandedDocument();
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [expanded, closeExpandedDocument]);

  function selectDocument(documentId: string) {
    const scrollPosition = window.scrollY;
    setSelectedId(documentId);
    setConsultedIds((current) => new Set(current).add(documentId));
    requestAnimationFrame(() => window.scrollTo({ top: scrollPosition, behavior: "auto" }));
  }

  function expandStackedDocument(documentId: string, opener: HTMLButtonElement | null) {
    expandOpener.current = opener;
    setSelectedId(documentId);
    setConsultedIds((current) => new Set(current).add(documentId));
    setImageZoom(1);
    if (projection) projection.open(projectionItems(documents, highlightScope), documents.findIndex(item=>item.id===documentId));
    else setExpanded(true);
  }

  return (
    <aside className="documents-pane" aria-labelledby="documents-title">
      <div className="documents-module">
        {!selected ? (
          <div className="documents-empty" role="status">
            <span className="documents-empty-icon" aria-hidden="true">◇</span>
            <h3>Aucun document requis</h3>
            <p>Cette question ne nécessite aucun document historique. Appuie-toi sur tes connaissances pour formuler ta réponse.</p>
          </div>
        ) : (
          <>
          <div className={`document-system-card${stacked ? " document-system-card--stacked" : ""}${fitAll ? " document-system-card--fit" : ""}`}>
            {stacked ? <div ref={stackedListRef} className="stacked-document-list" style={{ gridTemplateRows: `repeat(${documents.length}, minmax(0, 1fr))` }}>{documents.map((document) => <DocumentCard onOpen={card => expandStackedDocument(document.id, card.querySelector<HTMLButtonElement>(".expand-document"))} className={`stacked-document${highlightScope ? " stacked-document--highlightable" : ""}`} key={document.id} onClick={(event) => {
              if ((event.target as HTMLElement).closest("button, details, a, .question-selectable-text")) return;
              if (highlightScope && !(event.target as HTMLElement).closest(".historical-document-image")) return;
              expandStackedDocument(document.id, event.currentTarget.querySelector<HTMLButtonElement>(".expand-document"));
            }}>
              <DocumentContent document={document} highlightScope={highlightScope} compact imageOnLeft={fitAll} onExpand={button => expandStackedDocument(document.id, button)} />
            </DocumentCard>)}</div> : <>
            <DocumentCard className="document-preview" onOpen={card => expandStackedDocument(selected.id, card.querySelector<HTMLButtonElement>(".expand-document"))}>
              <DocumentContent document={selected} highlightScope={highlightScope} onExpand={button => expandStackedDocument(selected.id, button)} />
            </DocumentCard>
            <div className="document-separator" aria-hidden="true" />
            <div className="document-navigation" aria-label="Navigation entre les documents">
            <div className="document-navigation-status" aria-live="polite">{consultedIds.size} sur {documents.length} {consultedIds.size === 1 ? "consulté" : "consultés"}</div>
            <div className="document-thumbnails" role="group" aria-label="Choisir un document">
              {documents.map((document) => (
                <button
                  key={document.id}
                  ref={(element) => { if (element) thumbnailRefs.current.set(document.id, element); }}
                  type="button"
                  aria-pressed={document.id === selected?.id}
                  aria-label={`Ouvrir le document ${document.displayOrder}, ${getNeutralDocumentType(document).toLocaleLowerCase("fr")}${consultedIds.has(document.id) ? ", consulté" : ""}`}
                  onClick={() => selectDocument(document.id)}
                >
                  <DocumentThumbnailPreview document={document} />
                  <strong>Document {document.displayOrder}</strong>
                  <span>{getNeutralDocumentType(document)}</span>
                  {consultedIds.has(document.id) ? <em aria-hidden="true">✓ Consulté</em> : null}
                </button>
              ))}
            </div>
            </div>
            </>}
          </div>
          {expanded ? (
            <div className="document-modal-backdrop" style={visibleViewport ? { ...visibleViewport, right: "auto", bottom: "auto" } : undefined} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeExpandedDocument(); }}>
              <section className="document-modal" style={visibleViewport ? { width: "100%", height: "100%", maxWidth: 1400, maxHeight: "100%" } : undefined} role="dialog" aria-modal="true" aria-labelledby="expanded-document-title">
                <button ref={closeButtonRef} type="button" className="close-document" onClick={closeExpandedDocument} aria-label="Fermer la vue agrandie">×</button>
                <DocumentContent document={selected} highlightScope={highlightScope} expanded imageZoom={imageZoom} onImageZoomChange={setImageZoom} />
              </section>
            </div>
          ) : null}
          </>
        )}
      </div>
    </aside>
  );
}

function getNeutralDocumentType(document: OrderedDocument) {
  if (document.id === "MU-LIGNES-QUEBEC") return document.typeLabel;
  return document.content.kind === "population_table" || document.content.kind === "comparison_table" ? "Tableau statistique" : document.content.kind === "historical_comparison_chart" ? "Graphique statistique" : document.typeLabel;
}

function getVisibleDocumentHeading(document: OrderedDocument) {
  if (document.id === "IND-I-005") return `${document.typeLabel} : ${document.title}`;
  if (document.id === "IND-I-006") return document.title;
  return document.id === "PN-I-002" || document.id === "PN-I-003" || document.id === "PN-I-004"
    ? document.title
    : getNeutralDocumentType(document);
}

function DocumentThumbnailPreview({ document }: { document: OrderedDocument }) {
  if (document.content.kind === "historical_image") {
    return <Image className="document-thumbnail-image" src={document.content.localSrc} alt={`Aperçu du document ${document.displayOrder} : ${document.content.alt}`} width={180} height={92} unoptimized />;
  }
  if (document.content.kind === "population_table") {
    return (
      <div className="document-thumbnail-table" aria-hidden="true">
        <table><tbody>{document.content.rows.map((row) => <tr key={row.region}><th>{row.region}</th><td>{row.population}</td><td>{row.representatives}</td></tr>)}</tbody></table>
      </div>
    );
  }
  if (document.content.kind === "comparison_table") {
    return <div className="document-thumbnail-table" aria-hidden="true"><table><tbody>
      {document.content.rows.map(row => <tr key={row.label}>
        <th>{row.label}</th>
        <td>{row.value}</td>
        {"secondValue" in row && <td>{row.secondValue}</td>}
        {"thirdValue" in row && <td>{row.thirdValue}</td>}
      </tr>).slice(0, 3)}
    </tbody></table></div>;
  }
  if (document.content.kind === "historical_comparison_chart") {
    return <div className="document-thumbnail-table" aria-hidden="true"><table><tbody>{document.content.chart.items.slice(0, 3).map((item) => <tr key={item.id}><th>{item.label}</th><td>{item.displayValue}</td></tr>)}</tbody></table></div>;
  }
  if (document.content.kind === "historical_timeline") {
    return <div className="document-thumbnail-timeline" aria-hidden="true">{document.content.entries.map((entry) => <span key={entry.date}>{entry.date}</span>)}</div>;
  }
  if (document.content.kind === "political_structure_diagram") {
    return document.content.period === "gouvernement-responsable"
      ? <div className="document-thumbnail-diagram" aria-hidden="true"><span>Couronne → Gouverneur</span><i>↓</i><span>Ministère ⇄ Assemblée</span><i>↑</i><span>Électeurs</span></div>
      : <div className="document-thumbnail-diagram" aria-hidden="true"><span>Couronne</span><i>↓</i><span>Gouverneur</span><i>↓</i><span>Conseils · Assemblée</span></div>;
  }
  return <blockquote className="document-thumbnail-quote" aria-hidden="true">{document.content.adapted ? document.content.excerpt : <>« {document.content.excerpt} »</>}</blockquote>;
}

function documentPresentation(document: OrderedDocument, highlightScope?: string) {
  function highlightText(text: string, part: string) {
    return highlightScope
      ? <QuestionTextHighlighter text={text} storageKey={`${highlightScope}:document:${document.id}:${part}`} />
      : text;
  }
  const identification = document.content.kind === "population_table" || document.content.kind === "comparison_table" || document.content.kind === "historical_comparison_chart"
    ? [document.sourceLabel, document.dateLabel].filter(Boolean).join(" · ")
    : [document.authorLabel ?? document.institutionLabel ?? document.sourceLabel, document.dateLabel].filter(Boolean).join(" · ");
  return { highlightText, identification };
}

function DocumentMetadata({ document }: { document: OrderedDocument }) {
  return <>
    <dl className="document-metadata">
    <dt>Nature du document</dt><dd>{document.typeLabel}</dd>
    {document.content.kind === "historical_image" && document.content.description ? <><dt>Description factuelle</dt><dd>{document.content.description}</dd></> : null}
    {document.dateLabel ? <><dt>Date</dt><dd>{document.dateLabel}</dd></> : null}
    {document.authorLabel ? <><dt>Auteur</dt><dd>{document.authorLabel}</dd></> : null}
    {document.institutionLabel ? <><dt>Institution ou lieu de présentation</dt><dd>{document.institutionLabel}</dd></> : null}
    {document.originalDocumentLabel ? <><dt>Document original</dt><dd>{document.originalDocumentLabel}</dd></> : null}
    {document.publicationLabel ? <><dt>Publication</dt><dd>{document.publicationLabel}</dd></> : null}
    <dt>Source complète</dt><dd>{document.sourceLabel}</dd>
    <dt>Droits et attribution</dt><dd>{document.rightsLabel}</dd>
    </dl>
    {document.sourceUrls.length ? <ul className="document-links" aria-label="Liens de référence">{document.sourceUrls.map((url, index) => <li key={`${url}-${index}`}><a href={url} target="_blank" rel="noreferrer">Consulter la référence {index + 1}</a></li>)}</ul> : null}
  </>;
}

function WrittenDocument({ document, highlightScope }: { document: OrderedDocument; highlightScope?: string }) {
  const { highlightText } = documentPresentation(document, highlightScope);
  return document.content.kind === "population_table" ? (
    <div className="population-table-wrap">
      <table>
        <caption>{highlightText("Population et représentation des deux Canadas","table-caption")}</caption>
        <thead><tr><th scope="col">Section</th><th scope="col">Population</th><th scope="col">Représentation</th></tr></thead>
        <tbody>{document.content.rows.map((row) => <tr key={row.region}><th scope="row">{highlightText(row.region,`region:${row.region}`)}</th><td>{highlightText(row.population,`population:${row.region}`)}</td><td>{highlightText(row.representatives,`representatives:${row.region}`)}</td></tr>)}</tbody>
      </table>
    </div>
  ) : document.content.kind === "comparison_table" ? (
    <div className="population-table-wrap">
      <table className={document.content.headers.length === 4 ? "comparison-triple" : document.content.headers.length === 3 ? "comparison-pair" : undefined}>
        <caption className={document.content.caption.startsWith("Université ") ? "university-table-title" : undefined}>{highlightText(document.content.caption,"table-caption")}</caption>
        <thead><tr>{document.content.headers.map((header) => <th scope="col" key={header}>{highlightText(header,`header:${header}`)}</th>)}</tr></thead>
        <tbody>{document.content.rows.map(row => <tr key={row.label}>
          <th scope="row">{highlightText(row.label,`label:${row.label}`)}</th>
          <td>{highlightText(row.value,`value:${row.label}`)}</td>
          {"secondValue" in row && <td>{highlightText(row.secondValue,`secondValue:${row.label}`)}</td>}
          {"thirdValue" in row && <td>{highlightText(row.thirdValue,`thirdValue:${row.label}`)}</td>}
        </tr>)}</tbody>
      </table>
      {document.visibleTableNote && <p className="document-table-note">{highlightText(document.visibleTableNote, "table-note")}</p>}
    </div>
  ) : document.content.kind === "historical_comparison_chart" ? (
    <HistoricalComparisonChart chart={document.content.chart} />
  ) : document.content.kind === "historical_timeline" ? (
    <div className="historical-timeline-document">
      {document.content.entries.map((entry) => <article key={entry.date}>
        <strong>{highlightText(entry.date,`timeline:${entry.date}:date`)}</strong>
        <Image src={entry.imageUrl} alt={entry.imageAlt} width={420} height={250} unoptimized />
        <small>{highlightText(entry.phase,`timeline:${entry.date}:phase`)}</small>
        <h4>{highlightText(entry.title,`timeline:${entry.date}:title`)}</h4>
        <p>{highlightText(entry.description,`timeline:${entry.date}:description`)}</p>
        <cite>{entry.credit}</cite>
      </article>)}
    </div>
  ) : document.content.kind === "political_structure_diagram" && document.content.period === "gouvernement-responsable" ? (
    <div className="student-political-structure responsible-government-structure responsible-government-1848" role="img" aria-label="Schéma du gouvernement responsable de 1848 : la Couronne agit par le gouvernement britannique; le gouvernement britannique recommande la nomination du gouverneur; le gouverneur nomme les conseils; le Conseil exécutif conseille le gouverneur et doit conserver la confiance de l’Assemblée; le Conseil législatif et l’Assemblée adoptent les lois; les électeurs du Haut-Canada et du Bas-Canada élisent chacun 42 députés.">
      <div className="ps-node rg-crown"><strong>Couronne britannique</strong></div>
      <div className="rg-link">agit par l’intermédiaire du ↓</div>
      <div className="ps-node rg-british-government"><strong>Gouvernement britannique</strong></div>
      <div className="rg-link">recommande la nomination du ↓</div>
      <div className="ps-node ps-governor rg-governor"><strong>Gouverneur général</strong><span>Sanctionne les lois</span></div>
      <div className="rg-two-links"><span><b>nomme ↓</b></span><span><b>nomme ↓</b></span></div>
      <div className="rg-councils"><div className="ps-node ps-ministry"><strong>Conseil exécutif</strong><span>Le chef de la majorité choisit ses ministres dans le Conseil exécutif.</span><span>Met en application les lois</span></div><div className="ps-node rg-legislative-council"><strong>Conseil législatif</strong><span>Étudie les projets de loi</span></div></div>
      <div className="rg-two-links rg-assembly-links"><span><b>doit conserver la confiance de ↓</b></span><span><b>adopte les lois avec ↓</b></span></div>
      <div className="ps-node ps-assembly rg-assembly"><strong>Assemblée législative · 84 députés</strong><span>Vote les lois, les taxes et les crédits</span></div>
      <div className="rg-two-links rg-election-links"><span>élit 42 députés ↑</span><span>élit 42 députés ↑</span></div>
      <div className="rg-populations"><div className="ps-node ps-voters"><strong>Population électorale du Haut-Canada</strong></div><div className="ps-node ps-voters"><strong>Population électorale du Bas-Canada</strong></div></div>
      <div className="responsible-loss"><strong>Si le Conseil exécutif perd la confiance de l’Assemblée</strong><span>Il démissionne ou demande la dissolution du Parlement et la tenue d’élections.</span></div>
    </div>
  ) : document.content.kind === "political_structure_diagram" ? (
    <div className="student-political-structure" role="img" aria-label="Schéma de la structure politique de l’Acte d’Union : la Couronne nomme le gouverneur; le gouverneur nomme les conseils; les électeurs élisent une Assemblée commune de 84 députés.">
      <div className="ps-node ps-crown"><small>Autorité impériale</small><strong>Couronne et Parlement britannique</strong><span>Adoptent l’Acte d’Union</span></div><div className="ps-arrow">nomme ↓</div>
      <div className="ps-node ps-governor"><small>Pouvoir exécutif</small><strong>Gouverneur général</strong><span>Nomme les conseils · sanctionne ou réserve les lois</span></div><div className="ps-arrow">nomme les membres et consulte ↓</div>
      <div className="ps-councils"><div className="ps-node"><small>Nommé</small><strong>Conseil exécutif</strong><span>Conseille le gouverneur et administre</span></div><div className="ps-node"><small>Nommé</small><strong>Conseil législatif</strong><span>Étudie et adopte les projets de loi</span></div></div>
      <div className="ps-council-links"><span><b>Le Conseil propose des mesures ↓</b><em>L’Assemblée vote les lois et les crédits ↑</em></span><span><b>Le Conseil étudie et adopte les projets ↓</b><em>L’Assemblée débat, vote et transmet les projets ↑</em></span></div><div className="ps-node ps-assembly"><small>Élue</small><strong>Assemblée législative · 84 députés</strong><span>Débat, vote les lois et les taxes</span><div><b>Canada-Ouest · 42</b><b>Canada-Est · 42</b></div></div><div className="ps-arrow">élisent ↑</div>
      <div className="ps-node ps-voters"><strong>Électeurs admissibles</strong></div>
    </div>
  ) : document.content.kind === "historical_excerpt" ? (
    <>
      <blockquote style={highlightScope ? { userSelect: "text", WebkitUserSelect: "text" } : undefined}>{highlightText(document.content.adapted ? document.content.excerpt : `« ${document.content.excerpt} »`, "excerpt")}</blockquote>
      {(document.content.vocabularyNote || document.content.contextNote) && (
        <aside className="document-context-note">
          {document.content.contextNote && <div><strong>Contexte</strong> — {highlightText(document.content.contextNote, "context-note")}</div>}
          {document.content.vocabularyNote && <div className="document-vocabulary-note">{highlightText(document.content.vocabularyNote, "vocabulary-note")}</div>}
        </aside>
      )}
    </>
  ) : null;
}

function projectionItems(documents: OrderedDocument[], highlightScope?: string) {
  return documents.map(document => {
    const { highlightText, identification } = documentPresentation(document, highlightScope);
    const image = document.content.kind === "historical_image" ? document.content : null;
    return {
      id: document.id,
      label: getVisibleDocumentHeading(document),
      text: image ? null : <WrittenDocument document={document} highlightScope={highlightScope} />,
      image: image ? { src: image.localSrc, alt: image.alt } : undefined,
      notes: <>
        {image && <p>{highlightText(image.visibleCaption || document.title, "caption")}</p>}
        {image?.visibleCaptionNote && <small>{highlightText(image.visibleCaptionNote, "caption-note")}</small>}
        {identification && <p className={dossierStyles.credit}>Source · <strong>{highlightText(identification, "identification")}</strong></p>}
      </>,
      details: <DocumentMetadata document={document} />,
    };
  });
}

function SectionCTaskReminder({ children }: { children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" className="section-c-plan-toggle section-c-task-toggle" aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}>
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 3h10l4 4v14H3V3h4Zm1 6h8M8 13h8M8 17h5" />
      </svg>
      Revoir la tâche
    </button>
    <dialog ref={dialog} className="section-c-task-dialog" aria-label="Ma tâche"
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const rect = event.currentTarget.getBoundingClientRect();
        if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) event.currentTarget.close();
      }}>
      <div className="section-c-task-heading">
        <strong>Ma tâche</strong>
        <button type="button" onClick={() => dialog.current?.close()}>Fermer ×</button>
      </div>
      <div className="section-c-task-body">{children}</div>
    </dialog>
  </>;
}

function DevelopmentDocuments({ documents, highlightScope }: { documents: OrderedDocument[]; highlightScope?: string }) {
  const items = projectionItems(documents, highlightScope);
  return <aside className="development-dossier" aria-labelledby="documents-title">
    <DocumentDossier section="C" items={items} />
  </aside>;
}

// Les dimensions déclarées à Next/Image sont communes à toute la banque.
// Seul le fichier chargé indique le format réel de cette illustration.
function usePortraitImage(src: string | undefined) {
  const [portraitSrc, setPortraitSrc] = useState<string>();
  function onLoad({ currentTarget: image }: React.SyntheticEvent<HTMLImageElement>) {
    setPortraitSrc(image.naturalHeight > image.naturalWidth ? src : undefined);
  }
  return { portrait: !!src && portraitSrc === src, onLoad };
}

function ClassificationFigure({ content, title, caption, onOpen }: {
  content: Extract<OrderedDocument["content"], { kind: "historical_image" }>;
  title: string;
  caption: React.ReactNode;
  onOpen: () => void;
}) {
  const { portrait, onLoad } = usePortraitImage(content.localSrc);
  return <figure data-side-caption={portrait || undefined}>
    <button type="button" onClick={onOpen} aria-label={"Voir en grand · " + title}>
      <Image src={content.localSrc} alt={content.alt} width={600} height={380} unoptimized draggable={false} onLoad={onLoad} />
    </button>
    <figcaption>{caption}</figcaption>
  </figure>;
}

function DocumentContent({ document, expanded = false, compact = false, imageOnLeft = false, hideHeadingLabel = false, onExpand, imageZoom = 1, onImageZoomChange, highlightScope }: { document: OrderedDocument; expanded?: boolean; compact?: boolean; imageOnLeft?: boolean; hideHeadingLabel?: boolean; onExpand?: (button: HTMLButtonElement) => void; imageZoom?: number; onImageZoomChange?: (zoom: number) => void; highlightScope?: string }) {
  const { highlightText, identification } = documentPresentation(document, highlightScope);
  const { portrait, onLoad } = usePortraitImage(!imageOnLeft && document.content.kind === "historical_image" ? document.content.localSrc : undefined);
  const hasCaption = document.id !== "IND-I-005" && document.id !== "IND-I-006";
  // Toutes les vignettes de la section A ont la légende à droite. La visionneuse conserve son format.
  const sideCaption = imageOnLeft || portrait || document.id === "PN-I-003";
  const creditInCaption = document.content.kind === "historical_image" && sideCaption && hasCaption;
  const zoomViewportRef = useRef<HTMLDivElement>(null);
  const liveImageZoomRef = useRef(imageZoom);
  const zoomAnchorRef = useRef<{ x: number; y: number; left: number; top: number; width: number; height: number } | null>(null);
  const changeImageZoom = useCallback((nextZoom: number, point?: { clientX?: number; clientY?: number }) => {
    const next = clampDocumentImageZoom(nextZoom);
    if (!onImageZoomChange || next === liveImageZoomRef.current) return;
    const viewport = zoomViewportRef.current;
    const figure = viewport?.querySelector("figure");
    if (viewport && figure) {
      const bounds = viewport.getBoundingClientRect();
      const canvas = figure.getBoundingClientRect();
      zoomAnchorRef.current = {
        x: Math.max(0, Math.min(viewport.clientWidth, point?.clientX === undefined ? viewport.clientWidth / 2 : point.clientX - bounds.left - viewport.clientLeft)),
        y: Math.max(0, Math.min(viewport.clientHeight, point?.clientY === undefined ? viewport.clientHeight / 2 : point.clientY - bounds.top - viewport.clientTop)),
        left: viewport.scrollLeft, top: viewport.scrollTop, width: canvas.width, height: canvas.height,
      };
    }
    liveImageZoomRef.current = next;
    onImageZoomChange(next);
  }, [onImageZoomChange]);

  useLayoutEffect(() => {
    liveImageZoomRef.current = imageZoom;
    const viewport = zoomViewportRef.current;
    const figure = viewport?.querySelector("figure");
    const anchor = zoomAnchorRef.current;
    if (!viewport || !figure || !anchor) return;
    const canvas = figure.getBoundingClientRect();
    viewport.scrollLeft = anchoredDocumentScroll(anchor.left, anchor.x, anchor.width, canvas.width);
    viewport.scrollTop = anchoredDocumentScroll(anchor.top, anchor.y, anchor.height, canvas.height);
    zoomAnchorRef.current = null;
  }, [imageZoom]);

  useEffect(() => {
    const viewport = zoomViewportRef.current;
    if (!expanded || !onImageZoomChange || !viewport) return;
    return bindDocumentTrackpadZoom(viewport, {
      getZoom: () => liveImageZoomRef.current,
      getPageHeight: () => viewport.clientHeight,
      onZoom: changeImageZoom,
    });
  }, [expanded, document.id, onImageZoomChange, changeImageZoom]);

  const compactTextLength = compact && document.content.kind === "historical_excerpt" ? document.content.excerpt.length : 0;
  const compactDensity = !compact ? "" : compactTextLength <= 300 ? " document-content-compact--short" : compactTextLength <= 430 ? " document-content-compact--medium" : " document-content-compact--long";

  const projection = useHistoryProjection();
  const inlineAction = !!projection && !!onExpand;
  const heading = hideHeadingLabel ? <strong>Document {document.displayOrder}</strong> : <>
            <strong>Document {document.displayOrder}</strong>
            <span aria-hidden="true"> · </span>
            <small>{getVisibleDocumentHeading(document)}</small>
          </>;
  const expandAction = onExpand ? (
          <button type="button" className="expand-document" onClick={event => onExpand(event.currentTarget)} aria-haspopup="dialog">
            <DocumentExpandIcon />
            Agrandir
          </button>
        ) : null;
  return (
    <div className={`document-content${expanded ? " document-content-expanded" : ""}${compact ? " document-content-compact" : ""}${compactDensity}`}>
      <div className={`document-content-group document-content-group-${document.content.kind === "historical_image" ? "visual" : "textual"}`}>
        <h3 id={expanded ? "expanded-document-title" : undefined}>
          {inlineAction ? <><span className="hp-doc-label">{heading}</span>{expandAction}</> : heading}
        </h3>
        {document.content.kind === "historical_image" ? (<>
          {expanded && onImageZoomChange ? <div className="document-image-zoom-controls" role="group" aria-label="Agrandissement de la carte">
            <button type="button" aria-label="Réduire la carte de 5 %" disabled={imageZoom <= 1} onClick={() => changeImageZoom(Math.max(1, Number((imageZoom - .05).toFixed(2))))}>−</button>
            <button type="button" className="document-image-zoom-reset" aria-label="Afficher l’image complète" onClick={() => changeImageZoom(1)}>{Math.round(imageZoom * 100)} %</button>
            <button type="button" aria-label="Agrandir la carte de 5 %" disabled={imageZoom >= 3} onClick={() => changeImageZoom(Math.min(3, Number((imageZoom + .05).toFixed(2))))}>+</button>
          </div> : null}
          <div ref={zoomViewportRef} className={`document-visual-viewport${expanded ? " document-visual-viewport--expanded" : ""}`} title={expanded ? "Pince avec deux doigts sur le trackpad pour zoomer ou dézoomer." : undefined}>
            <figure className={`historical-document-figure${imageZoom > 1 ? " is-zoomed" : ""}`} data-document-id={document.id} data-side-caption={sideCaption || undefined} style={imageZoom > 1 ? { width: `${imageZoom * 100}%`, height: `${imageZoom * 100}%` } : undefined}>
              <Image className="historical-document-image" loading={compact ? "eager" : undefined} src={document.content.localSrc} alt={document.content.alt} width={1600} height={1100} unoptimized onLoad={imageOnLeft ? undefined : onLoad} />
              {hasCaption ? <figcaption className={document.content.visibleCaption ? "historical-document-caption historical-document-caption--expanded" : "historical-document-caption"}>
                {document.content.visibleCaption ? <>{document.id !== "RFP-I-003" && document.id !== "MIG-I-002" && !document.id.startsWith("MU-BAIN-") && !["MU-SAINT-JEAN-1900", "MU-SAINT-HENRI-1910", "MU-PANET-1938", "MU-GUICHET-1912"].includes(document.id) ? <strong>{["RFP-I-001", "IND2-ETAT-ECOLE", "IND2-HQ-BEAUHARNOIS", "IND2-CRISE-MEURLING", "IND2-FILAGE-CAP", "IND2-FILAGE-SHAWINIGAN"].includes(document.id) ? "Description factuelle" : "Description traduite"}</strong> : null}<span>{highlightText(document.content.visibleCaption,"caption")}</span>{document.content.visibleCaptionNote ? <small>{highlightText(document.content.visibleCaptionNote,"caption-note")}</small> : null}</> : highlightText(document.title,"caption")}
                {creditInCaption && <span className="document-identification">{highlightText(identification, "identification")}</span>}
              </figcaption> : null}
            </figure>
          </div>
        </>) : <WrittenDocument document={document} highlightScope={highlightScope} />}
        {creditInCaption ? null : document.content.kind === "historical_excerpt"
          ? <cite className="document-identification">{highlightText(identification,"identification")}</cite>
          : <p className="document-identification">{highlightText(identification,"identification")}</p>}
      </div>
      <div className="document-flex-space" aria-hidden="true" />
      <div className="document-actions">
        {!inlineAction && expandAction}
        <details className="document-details">
          <summary><span className="document-details-label">Détails</span><span className="document-details-close-label">Fermer les détails</span></summary>
          <DocumentMetadata document={document} />
        </details>
      </div>
    </div>
  );
}
