"use client";

import Image from "next/image";
import Link from "next/link";
import { DragEvent as ReactDragEvent, FormEvent, Fragment, useEffect, useMemo, useRef, useState } from "react";
import { ThemeToggle } from "../../tableau-de-bord/theme-toggle";
import { StudentLogoutButton } from "../../logout-button";
import { saveConsolidationOutcomeToDatabase, saveStudentOutcomeToDatabase, saveStudentProgressToDatabase } from "../progress-actions";
import { analyzeAuthorizedConsolidationCoachTurn, analyzeAuthorizedStudentResponse } from "../analysis-actions";
import { personalizeCompletedStudentSummary } from "../summary-actions";
import { analyzeTeacherTestResponse } from "@/app/teacher/api-test/actions";
import { CausesConsequencesLearningAnalyzer } from "@/lib/pedagogical-session-engine/causes-consequences-learning-analyzer";
import { CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID } from "@/lib/teacher-activity-creator/intellectual-operation-learning";
import { createStudentProgressContract, restoreStudentProgress } from "@/lib/student-progress";
import { createConfiguredDataRepository } from "@/lib/data-repository";
import { createDemoPedagogicalDefinition, createPedagogicalFeedback, createPedagogicalSession, finalizePedagogicalSession, LocalDeterministicResponseAnalyzer, MAX_EXPLICIT_HINT_LEVEL, MAX_PEDAGOGICAL_ATTEMPTS, pedagogicalQuestionAttemptLimit, requestNextHint, skipQuestionAfterAnalysisUnavailable, submitStudentResponse, type PedagogicalSessionState, type ResponseAnalyzer } from "@/lib/pedagogical-session-engine";
import { getHistoricalPeriodLabel } from "@/lib/student-dashboard/historical-period";
import { getCurrentLearningQuestion, getInitialQuestionDocument, getLearningSessionHeading, getQuestionDocuments } from "@/lib/student-learning-session/presentation";
import type { LearningSessionDocument, LearningSessionMessage, LearningSessionQuestion, StudentLearningSessionData } from "@/lib/student-learning-session/types";
import { createResponseRevision, type ResponseRevision } from "@/lib/student-learning-session/response-revision";
import { SOCRATO_INITIAL_RESPONSE_PROMPT } from "@/lib/student-learning-session/initial-message";
import { arpTextSegments, arpChangedTextRange, applyARPRevision, arpPartDisplayText, arpRelationMarkerSuggestion, ARP_ROLES, ARP_LABELS, ARP_STATUS_LABELS, type ARPReview, type ARPRole } from "@/lib/student-learning-session/arp-review";
import { SectionCWritingPlan } from "@/app/components/section-c-writing-plan";
import { sectionCOpeningMessage } from "@/lib/student-learning-session/section-c-writing-plan";
import { HistoricalComparisonChart } from "@/app/components/historical-comparison-chart";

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

function revealNewestConversationMessage(region: HTMLDivElement, message: HTMLElement) {
  const regionTop = region.getBoundingClientRect().top;
  const messageTop = message.getBoundingClientRect().top;
  const targetTop = Math.max(0, region.scrollTop + messageTop - regionTop - 16);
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

function multipleChoiceRetryPrompt(question: LearningSessionQuestion) {
  if (question.id === "question:economie-coloniale:multiple-choice-001") {
    return "Pas tout à fait. Vérifie qui adopte ces lois et quelles céréales bénéficient d’un avantage tarifaire.";
  }
  if (question.id === "question:economie-coloniale:multiple-choice-002") {
    return "Pas tout à fait. Repère les partenaires de l’entente et distingue plusieurs produits naturels de l’ensemble des produits.";
  }
  return question.localHint ? `Pas tout à fait. ${question.localHint}` : "Pas tout à fait. Relis la question et compare les choix, puis réessaie.";
}

function correctAnswerCount(count: number, total: number, past = false) {
  if (count === 0) return past ? `Aucune réponse sur ${total} n’était correcte.` : `Aucune réponse n’est correcte sur ${total}.`;
  if (count === 1) return past ? `Une réponse sur ${total} était correcte.` : `Une réponse est correcte sur ${total}.`;
  return past ? `${count} réponses sur ${total} étaient correctes.` : `${count} réponses sont correctes sur ${total}.`;
}

function AnalysisWaiting({ label }: { label: string }) {
  return <p className="analysis-waiting-message analysis-waiting-animated" role="status"><span className="analysis-waiting-spinner" aria-hidden="true" /><span>{label}<span className="analysis-waiting-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></span></p>;
}

function StudentAnnotatedResponse({ review, pausedParts, onShowCorrections }: { review: ARPReview; pausedParts: string[]; onShowCorrections: () => void }) {
  const previousTextRef = useRef<string | null>(null);
  const previousText = previousTextRef.current;
  const changed = arpChangedTextRange(previousText, review.sourceText);
  const segments = arpTextSegments(review);
  let position = 0;
  useEffect(() => { previousTextRef.current = review.sourceText; }, [review.sourceText]);
  return <section className="student-annotated-response arp-text-review" aria-label="Ta réponse et son repérage ARP">
    <header className="student-annotation-header"><strong>Ton texte annoté</strong></header>
    <div className="arp-legend" aria-label="Légende ARP">{ARP_ROLES.map((role) => <span key={role} className={`arp-key arp-${role}`}>{ARP_LABELS[role]}</span>)}</div>
    <blockquote className="arp-annotated-text">{segments.map((segment, index) => {
      const start = position;
      position += segment.text.length;
      const animate = start < changed.end && position > changed.start;
      const echoPaused = review.elements.some((element, elementIndex) => ARP_ROLES.some((role) => {
        if (!pausedParts.includes(`${elementIndex}:${role}`) || !element[role].quote) return false;
        const quoteStart = review.sourceText.indexOf(element[role].quote);
        return quoteStart >= 0 && start < quoteStart + element[role].quote.length && position > quoteStart;
      }));
      return segment.roles.length || segment.needsReview ? <mark key={index} className={`arp-highlight ${segment.roles.map((role) => `arp-${role}`).join(" ")}${segment.needsReview ? " arp-highlight--review" : ""}${echoPaused ? " arp-echo-paused" : ""}${animate ? " arp-annotation-new" : ""}`} style={animate ? { animationDelay: `${previousText === null ? Math.min(index * 70, 280) : 0}ms` } : undefined} title={`${segment.roles.map((role) => ARP_LABELS[role]).join(" / ") || "Passage"}${segment.needsReview ? " — à revoir" : ""}`}><span className="arp-inline-label" aria-hidden="true">{segment.roles.map((role) => ARP_LABELS[role][0]).join("/")}{segment.needsReview ? <b className="arp-inline-alert"> !</b> : null}</span>{segment.text}</mark> : <Fragment key={index}>{segment.text}</Fragment>;
    })}</blockquote>
    <button type="button" className="arp-text-toggle arp-go-to-cards" onClick={onShowCorrections}>Voir les cases ARP ↓</button>
  </section>;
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

function ARPTextReview({ review, editable, busy, pausedParts, onStartWriting, onRevise }: { review: ARPReview; editable: boolean; busy: boolean; pausedParts: string[]; onStartWriting: (index: number, role: ARPRole) => void; onRevise: (elementIndex: number, role: ARPRole, value: string) => Promise<ARPRevisionResult | null> }) {
  const [editing, setEditing] = useState<{ index: number; role: ARPRole } | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [phase, setPhase] = useState<"review" | "analyzing" | "feedback">("review");
  const [feedback, setFeedback] = useState<ARPRevisionResult | null>(null);
  const [showCards, setShowCards] = useState(true);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const allComplete = review.elements.length > 0 && review.elements.every((element) => element.coherence.status === "sound" && ARP_ROLES.every((role) => element[role].status === "present"));
  const congratulations = "Bravo ! 🎉 Tu as bien ciblé les affirmations, les raisons et les preuves nécessaires pour répondre à la question.";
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
  return <section className="arp-text-review arp-correction-review" aria-label="Accompagnement ARP">
    {phase === "analyzing" ? <div className="arp-analysis-stage" role="status"><strong>Socrato</strong><AnalysisWaiting label="Je vérifie ta correction" /></div> : null}
    {phase === "feedback" && feedback ? <div ref={feedbackRef} className={`arp-wide-feedback arp-wide-feedback--${feedback.allSucceeded || feedback.success ? "success" : "review"}`} role="status"><strong>Socrato</strong><p>{feedback.allSucceeded ? congratulations : feedback.success ? `${feedback.feedback} Tu peux maintenant compléter la prochaine case marquée d’un !.` : `Pas encore. ${feedback.feedback}`}</p></div> : null}
    {phase === "review" && allComplete ? <div className="arp-wide-feedback arp-wide-feedback--success" role="status"><strong>Socrato</strong><p>{congratulations}</p></div> : null}
    {phase !== "analyzing" && showCards ? <div key={feedback ? `${review.sourceText}-${feedback.success}` : "initial"} className={`arp-checks${feedback ? " arp-checks--reappear" : ""}`}>
      <p className="arp-status-legend"><span className="arp-legend-success">✓ Repéré et juste</span><span>·</span><span className="arp-legend-error">! Manquant ou à corriger</span></p>
      {review.elements.map((element, index) => <div key={index} className="arp-element-check">
        <h5><span className="arp-element-number">{index + 1}</span> {element.label}</h5>
        <ul>{ARP_ROLES.map((role) => {
          const part = element[role];
          const linkIssue = element.coherence.status !== "sound" && role === "reason" && ARP_ROLES.every((key) => element[key].status === "present");
          const needsWork = part.status !== "present" || linkIssue;
          const isEditing = editable && editing?.index === index && editing.role === role;
          const markerSuggestion = arpRelationMarkerSuggestion(review, index, role);
          return <li key={role} className={`arp-check arp-${role} arp-check--${needsWork ? "needs-work" : "present"}${needsWork && !pausedParts.includes(`${index}:${role}`) ? " arp-check--echo" : ""}`}>
            <div className="arp-card-status"><ARPStatusIcon key={`${part.quote}-${needsWork}`} success={!needsWork} /><span>{ARP_LABELS[role]} : {linkIssue ? "lien à revoir" : ARP_STATUS_LABELS[part.status]}</span></div>
            {editable && needsWork ? <button type="button" className="arp-edit-button" disabled={busy} aria-expanded={isEditing} aria-controls={`arp-edit-${index}-${role}`} onClick={() => { if (isEditing) document.getElementById(`arp-edit-${index}-${role}`)?.focus(); else openEditor(index, role); }}>{part.status === "missing" ? "Ajouter ma réponse" : "Modifier ma réponse"}</button> : null}
            {isEditing ? <form className="arp-card-editor" onSubmit={sendRevision}>
              <label htmlFor={`arp-edit-${index}-${role}`}>{part.status === "missing" ? "Ajoute" : "Modifie"} seulement {role === "affirmation" ? "ton affirmation" : role === "reason" ? "ta raison" : "ta preuve"}</label>
              <textarea id={`arp-edit-${index}-${role}`} aria-label={`${element.label} — ${ARP_LABELS[role]} — ma correction`} autoFocus rows={4} maxLength={2000} value={draft} onChange={(event) => { setDraft(event.target.value); onStartWriting(index, role); }} disabled={busy} />
              {error ? <p role="alert">{error}</p> : null}
              <div className="arp-editor-actions"><button type="submit" disabled={busy || !draft.trim()}>{busy ? "Vérification…" : "Envoyer cet élément"}</button><button type="button" disabled={busy} onClick={() => setEditing(null)}>Annuler</button></div>
            </form> : part.quote ? <blockquote className="arp-card-answer"><span>Ta réponse</span>{arpPartDisplayText(review, index, role)}</blockquote> : <p className="arp-card-answer arp-card-answer--empty">{part.status === "present" ? "Élément validé dans ta réponse précédente." : "Aucun élément ajouté pour le moment."}</p>}
            {needsWork ? <div className="arp-card-guidance"><p>{linkIssue ? element.coherence.comment : part.comment}</p></div> : null}
            {markerSuggestion ? <aside className="arp-marker-suggestion" aria-label={`Marqueurs de relation pour ${role === "reason" ? "la raison" : "la preuve"}`}><strong>{markerSuggestion.label}</strong><span>Marqueurs possibles — facultatif</span><ul>{markerSuggestion.examples.map((example) => <li key={example}>{example}</li>)}</ul></aside> : null}
          </li>;
        })}</ul>
      </div>)}
    </div> : null}
  </section>;
}

function ResponseRevisionContent({ revision }: { revision: ResponseRevision }) {
  const { sourceText, start, end, passage } = revision;
  return <section className="response-revision" aria-label="Ton texte avec le passage à revoir">
    <h4>Ton texte — passage à revoir</h4>
    <blockquote>{sourceText.slice(0, start)}<u className="response-revision__passage">{sourceText.slice(start, end)}</u>{sourceText.slice(end)}</blockquote>
    <h4>Pourquoi le revoir?</h4>
    <p>{passage.explanation}</p>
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

export function StudentLearningSessionView({ data, teacherPreview = false, classroomMode = false, persistProgress = true, teacherApiTest = false, forceReferenceCorrection = false, teacherPreviewExitHref = "/teacher/activities/new" }: { data: StudentLearningSessionData; teacherPreview?: boolean; classroomMode?: boolean; persistProgress?: boolean; teacherApiTest?: boolean; forceReferenceCorrection?: boolean; teacherPreviewExitHref?: string }) {
  const [interactiveEnhancementsReady, setInteractiveEnhancementsReady] = useState(false);
  useEffect(() => setInteractiveEnhancementsReady(true), []);
  const engineDefinition = useMemo(() => createDemoPedagogicalDefinition(data), [data]);
  const initialEngineState = useMemo(() => restoreStudentProgress(createPedagogicalSession(engineDefinition), data.progress), [data.progress, engineDefinition]);
  const teacherAnalysisErrorRef = useRef("");
  const analysisFallbackRef = useRef(false);
  const analyzer = useMemo<ResponseAnalyzer>(() => data.questions.some(({ id }) => id === CAUSES_CONSEQUENCES_LEARNING_QUESTION_ID)
    ? new CausesConsequencesLearningAnalyzer()
    : teacherApiTest || teacherPreview ? {
    async analyze(response) {
      teacherAnalysisErrorRef.current = "";
      const result = await analyzeTeacherTestResponse({
        notionId: data.notionId,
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
  } : new LocalDeterministicResponseAnalyzer(), [data.consolidationContext?.parentActivityId, data.source, teacherApiTest, teacherPreview]);
  const [engineState, setEngineState] = useState(initialEngineState);
  const [progressReady, setProgressReady] = useState(!persistProgress || data.source === "server");
  const [persistenceMessage, setPersistenceMessage] = useState("");
  const [analysisUnavailable, setAnalysisUnavailable] = useState(false);
  const [referenceCorrectionMode, setReferenceCorrectionMode] = useState(forceReferenceCorrection);
  const activeData = { ...data, currentQuestionIndex: engineState.currentQuestionIndex };
  const question = getCurrentLearningQuestion(activeData);
  const isInteractiveTimeline = question?.type === "interactive_timeline";
  const isInteractiveAssociation = question?.type === "interactive_association";
  const isInteractiveCausalChain = question?.type === "interactive_causal_chain";
  const isMultipleChoice = question?.type === "multiple_choice";
  const isDevelopment = question?.format === "development-150";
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
  const completionReady = !isDevelopment && Boolean(engineState.summary && finalFeedbackDelivered);
  const completionHref = `${data.dashboardHref.replace(/#.*$/, "")}${data.dashboardHref.includes("?") ? "&" : "?"}reveal=bilan#bilan`;
  const heading = getLearningSessionHeading(data);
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
  const [response, setResponse] = useState("");
  const [currentHint, setCurrentHint] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const activeQuestionState = engineState.questionStates[engineState.currentQuestionIndex];
  const activeQuestionDefinition = engineDefinition.questions[engineState.currentQuestionIndex];
  const activeAttemptLimit = activeQuestionDefinition ? pedagogicalQuestionAttemptLimit(activeQuestionDefinition) : MAX_PEDAGOGICAL_ATTEMPTS;
  const maximumHelpReceived = activeQuestionState.hintLevel >= MAX_EXPLICIT_HINT_LEVEL;
  const responseInputRef = useRef<HTMLTextAreaElement>(null);
  const submissionLockRef = useRef(false);
  const pendingSubmissionRef = useRef<{ id: string; questionId: string; questionIndex: number; content: string } | null>(null);
  const restoreResponseFocusRef = useRef(false);
  const conversationRef = useRef<HTMLElement>(null);
  const composerSlotRef = useRef<HTMLDivElement>(null);
  const composerFormRef = useRef<HTMLFormElement>(null);
  const [followingComposerBounds, setFollowingComposerBounds] = useState<{ left: number; width: number; height: number; bottom: number } | null>(null);
  const developmentComposerFollowing = isDevelopment && Boolean(response.trim()) && !submitting && engineState.status !== "completed";
  useEffect(() => {
    if (!developmentComposerFollowing) {
      setFollowingComposerBounds(null);
      return;
    }
    const slot = composerSlotRef.current;
    const form = composerFormRef.current;
    if (!slot || !form) return;
    let frame = 0;
    let followingStarted = false;
    let previousScrollY = window.scrollY;
    let downwardIntentAt = Number.NEGATIVE_INFINITY;
    let touchY = 0;
    const isEditingTarget = (target: EventTarget | null) => target instanceof Element && Boolean(target.closest("textarea,input,[contenteditable=true]"));
    const canScrollInside = (target: EventTarget | null, direction: 1 | -1 = 1) => {
      let element = target instanceof Element ? target : null;
      while (element && element !== document.body && element !== document.documentElement) {
        if (element instanceof HTMLElement) {
          const style = getComputedStyle(element);
          const scrollable = /auto|scroll|overlay/.test(style.overflowY) && element.scrollHeight > element.clientHeight + 1;
          const hasRoom = direction > 0 ? element.scrollTop + element.clientHeight < element.scrollHeight - 1 : element.scrollTop > 1;
          if (scrollable && (hasRoom || /contain|none/.test(style.overscrollBehaviorY))) return true;
        }
        element = element.parentElement;
      }
      return false;
    };
    const noteWheelIntent = (event: WheelEvent) => {
      if (event.deltaY <= 0 || canScrollInside(event.target)) {
        downwardIntentAt = Number.NEGATIVE_INFINITY;
        if (event.deltaY < 0 && !canScrollInside(event.target, -1)) reconnectIfHomeVisible();
        return;
      }
      downwardIntentAt = performance.now();
      startFollowing();
    };
    const noteScrollbarIntent = (event: PointerEvent) => {
      if (event.button === 0 && event.clientX >= document.documentElement.clientWidth && !isEditingTarget(event.target)) downwardIntentAt = performance.now();
    };
    const noteTouchStart = (event: TouchEvent) => { touchY = event.touches[0]?.clientY ?? 0; };
    const noteTouchIntent = (event: TouchEvent) => {
      const nextY = event.touches[0]?.clientY ?? touchY;
      if (Math.abs(nextY - touchY) > 2) {
        downwardIntentAt = nextY < touchY && !canScrollInside(event.target) ? performance.now() : Number.NEGATIVE_INFINITY;
        if (downwardIntentAt !== Number.NEGATIVE_INFINITY) startFollowing();
        else if (nextY > touchY && !canScrollInside(event.target, -1)) reconnectIfHomeVisible();
      }
      touchY = nextY;
    };
    const noteKeyboardIntent = (event: KeyboardEvent) => {
      if (!isEditingTarget(event.target) && (["ArrowUp", "PageUp", "Home"].includes(event.key) || (event.key === " " && event.shiftKey))) {
        downwardIntentAt = Number.NEGATIVE_INFINITY;
        if (!canScrollInside(event.target, -1)) reconnectIfHomeVisible();
      }
      if (["ArrowDown", "PageDown", "End", " "].includes(event.key) && !event.shiftKey && !isEditingTarget(event.target) && !canScrollInside(event.target)) {
        if (event.key === " " && event.target instanceof Element && event.target.closest("button,a,[role=button]")) return;
        downwardIntentAt = performance.now();
        startFollowing();
      }
    };
    const measure = () => {
      if (!followingStarted) return;
      const bounds = slot.getBoundingClientRect();
      const viewport = window.visualViewport;
      const next = {
        left: bounds.left,
        width: bounds.width,
        height: form.getBoundingClientRect().height,
        bottom: 12 + Math.max(0, window.innerHeight - (viewport ? viewport.height + viewport.offsetTop : window.innerHeight)),
      };
      setFollowingComposerBounds((current) => current && Object.keys(next).every((key) => current[key as keyof typeof next] === next[key as keyof typeof next]) ? current : next);
    };
    const scheduleMeasure = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        measure();
      });
    };
    const startFollowing = () => {
      if (followingStarted) return;
      followingStarted = true;
      // Mesure immédiate au premier geste vers le bas, sans attendre la fin du défilement.
      measure();
    };
    const reconnectIfHomeVisible = () => {
      const pageTop = Math.max(0, document.querySelector(".teacher-preview-navigation")?.getBoundingClientRect().bottom ?? 0);
      if (!followingStarted || slot.getBoundingClientRect().top < pageTop + 12) return;
      followingStarted = false;
      downwardIntentAt = Number.NEGATIVE_INFINITY;
      window.cancelAnimationFrame(frame);
      frame = 0;
      setFollowingComposerBounds(null);
    };
    const handlePageScroll = () => {
      const nextY = window.scrollY;
      const now = performance.now();
      // En remontant, le champ reprend sa place dès que son emplacement revient à l’écran.
      if (nextY < previousScrollY - 1) {
        downwardIntentAt = Number.NEGATIVE_INFINITY;
        reconnectIfHomeVisible();
      }
      // Un déplacement automatique dû à la saisie ne déclenche jamais le suivi.
      if (nextY > previousScrollY && now - downwardIntentAt < 1000) startFollowing();
      previousScrollY = nextY;
      if (followingStarted) scheduleMeasure();
    };
    const observer = new ResizeObserver(scheduleMeasure);
    observer.observe(slot);
    observer.observe(form);
    window.addEventListener("resize", scheduleMeasure);
    window.addEventListener("scroll", handlePageScroll, { passive: true });
    window.addEventListener("wheel", noteWheelIntent, { passive: true });
    window.addEventListener("pointerdown", noteScrollbarIntent, { passive: true });
    window.addEventListener("touchstart", noteTouchStart, { passive: true });
    window.addEventListener("touchmove", noteTouchIntent, { passive: true });
    window.addEventListener("keydown", noteKeyboardIntent);
    window.visualViewport?.addEventListener("resize", scheduleMeasure);
    window.visualViewport?.addEventListener("scroll", scheduleMeasure);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", scheduleMeasure);
      window.removeEventListener("scroll", handlePageScroll);
      window.removeEventListener("wheel", noteWheelIntent);
      window.removeEventListener("pointerdown", noteScrollbarIntent);
      window.removeEventListener("touchstart", noteTouchStart);
      window.removeEventListener("touchmove", noteTouchIntent);
      window.removeEventListener("keydown", noteKeyboardIntent);
      window.visualViewport?.removeEventListener("resize", scheduleMeasure);
      window.visualViewport?.removeEventListener("scroll", scheduleMeasure);
    };
  }, [developmentComposerFollowing]);
  useEffect(() => {
    if (!isDevelopment || !submitting) return;
    const frame = window.requestAnimationFrame(() => conversationRef.current?.scrollIntoView({ behavior: "auto", block: "start" }));
    return () => window.cancelAnimationFrame(frame);
  }, [isDevelopment, submitting]);
  const messagesRegionRef = useRef<HTMLDivElement>(null);
  const newestMessageRef = useRef<HTMLElement>(null);
  const choiceFeedbackRef = useRef<HTMLElement>(null);
  const renderedMessageCountRef = useRef(messages.length);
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
    const annotation = region ? [...region.querySelectorAll<HTMLElement>(".student-annotated-response")].at(-1) : undefined;
    if (isDevelopment && messages.at(-1)?.arpReview && annotation) annotation.scrollIntoView({ block: "start", behavior: "auto" });
    else if (region && newestMessage) revealNewestConversationMessage(region, newestMessage);
  }, [messages]);

  useEffect(() => {
    if (!completionReady || !messagesRegionRef.current) return;
    const frame = window.requestAnimationFrame(() => {
      const region = messagesRegionRef.current;
      if (!region) return;
      const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      region.scrollTo({ top: region.scrollHeight, behavior: reducedMotion ? "auto" : "smooth" });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [completionReady]);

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
      const minimumHeight = compact ? 56 : 88;
      const maximumHeight = compact ? 112 : 200;
      textarea.style.height = compact ? "0px" : "auto";
      textarea.style.height = `${Math.min(Math.max(textarea.scrollHeight, minimumHeight), maximumHeight)}px`;
      textarea.style.overflowY = textarea.scrollHeight > maximumHeight ? "auto" : "hidden";
    };
    resizeTextarea();
    window.addEventListener("resize", resizeTextarea);
    return () => window.removeEventListener("resize", resizeTextarea);
  }, [response, isDevelopment]);

  if (!question) return null;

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
      const transition = await withResponseAnalysisTimeout(submitStudentResponse(engineDefinition, engineState, content, analyzer));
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
            const updatedReview = { sourceText: content, elements, correctionQuote: revision?.passage.quote };
            return current.map((message) => message.id === target.messageId
              ? { ...message, content: "", revision, arpReview: updatedReview }
              : message.id === sourceMessage?.id ? { ...message, arpAnnotation: updatedReview } : message);
          });
        } else {
          const conversationFeedback = transition.hint ? `${feedback.studentFacingText}\n\nIndice\n${transition.hint.text}` : feedback.studentFacingText;
          const revision = createResponseRevision(content, analysis);
          const review = isDevelopment && analysis?.arpAnalysis?.length ? { sourceText: content, elements: analysis.arpAnalysis, correctionQuote: revision?.passage.quote } : undefined;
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

  const responseUnavailable = submitting || engineState.status === "completed" || (activeAttemptLimit !== null && activeQuestionState.attemptNumber >= activeAttemptLimit);
  const sendUnavailable = !response.trim() || responseUnavailable;
  const latestARPReviewIndex = messages.findLastIndex((message) => Boolean(message.arpReview));
  const questionDocuments = getQuestionDocuments(activeData);
  const usesEmbeddedCauseDocumentBank = interactiveEnhancementsReady && isInteractiveAssociation && Boolean(question.associationInteraction?.causeDocuments?.length);
  const usesEmbeddedAssociationDocumentBank = interactiveEnhancementsReady && isInteractiveAssociation && Boolean(question.associationInteraction?.items.some(({ documentId }) => documentId));
  const useStackedDocuments = questionDocuments.length > 0 && !isInteractiveTimeline && !isInteractiveAssociation;
  const isShortAnswerWithoutDocuments = question.format === "short-answer" && questionDocuments.length === 0;

  async function completeObjectiveQuestion(satisfactory: boolean, recordedAttemptNumber?: number) {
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
      advancedMastery: satisfactory && !receivedHelp,
      demonstratedKnowledgeIds: satisfactory ? [...questionState.historicalKnowledgeIds] : [],
      demonstratedOperationIds: satisfactory ? [...questionState.operationIds] : [],
      observedStrengths: satisfactory ? ["Tu as correctement mobilisé les connaissances et la démarche demandées."] : [],
      consolidationTargets: satisfactory ? [] : ["Revois les associations attendues avant de poursuivre."],
      questionPrompt: question.prompt,
      completedAt,
    };
    const questionStates = engineState.questionStates.with(engineState.currentQuestionIndex, { ...questionState, attemptNumber: result.attemptNumber, status: "completed" as const, result });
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
        await createConfiguredDataRepository(window.localStorage).saveStudentOutcome(state.summary);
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
    const selectedOption = question.answerOptions?.find(({ label }) => label === selectedAnswer);
    const correct = Boolean(selectedOption?.correct);
    const nextAttempt = activeQuestionState.attemptNumber + 1;
    const exhausted = !correct && nextAttempt >= MAX_PEDAGOGICAL_ATTEMPTS;
    setChoiceFeedback(correct
      ? `Bonne réponse ! ${question.answerExplanation ?? "Cet ordre respecte la succession chronologique des événements."}`
      : exhausted
        ? `Tu as fait trois essais sérieux. Ce point reste à consolider. ${question.answerExplanation ? `Réponse attendue : ${question.answerExplanation}` : "Compare maintenant les choix avec les documents avant de poursuivre."}`
        : multipleChoiceRetryPrompt(question));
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

  function renderMultipleChoiceResponse(useFullPanel = false) {
    return (
      <section ref={choiceFeedbackRef} className={`multiple-choice-response${useFullPanel ? " multiple-choice-socrato-panel" : ""}`} aria-label="Validation du choix de réponse">
        <div className="multiple-choice-socrato-welcome"><article><strong>Socrato</strong><p>{SOCRATO_INITIAL_RESPONSE_PROMPT}</p></article></div>
        {choiceFeedback ? <div className={choiceFeedback.startsWith("Bonne") ? "choice-feedback-correct" : "choice-feedback-retry"} role="status"><strong>Socrato</strong><p>{choiceFeedback}</p>{activeQuestionState.status === "completed" && engineState.currentQuestionIndex < data.questions.length - 1 ? <button type="button" className="socrato-next-question" onClick={() => moveToQuestion(1)}>Passer à la question suivante →</button> : null}</div> : null}
        {completionReady && engineState.summary ? <SessionCompletionLink href={completionHref} strengths={engineState.summary.strengths} consolidationTargets={engineState.summary.consolidationTargets} teacherPreview={teacherPreview} /> : null}
      </section>
    );
  }

  function exitTeacherPreview() {
    window.close();
    window.setTimeout(() => {
      if (!window.closed) window.location.assign(teacherPreviewExitHref);
    }, 120);
  }

  return (
    <main data-question-id={question.id} className={`learning-session min-h-screen${teacherPreview && !teacherApiTest ? " teacher-preview-session" : ""}${classroomMode ? " classroom-session" : ""}`}>
      {teacherPreview && !teacherApiTest ? <nav className="teacher-preview-navigation" aria-label="Navigation du test enseignant"><strong>Mode test enseignant · aucune réponse enregistrée</strong><div><button type="button" disabled={engineState.currentQuestionIndex === 0} onClick={() => moveToQuestion(-1)}>← Question précédente</button><span>{progress.current === progress.total ? `Dernière question · ${progress.current} sur ${progress.total}` : `Question ${progress.current} sur ${progress.total}`}</span><button type="button" disabled={engineState.currentQuestionIndex >= data.questions.length - 1} onClick={() => moveToQuestion(1)}>Question suivante →</button><button type="button" className="teacher-preview-close" onClick={exitTeacherPreview}>Fermer l’aperçu</button></div></nav> : null}
      <header className="session-header">
        <div className="session-header-top">
          <Link href={data.dashboardHref} className="session-brand" aria-label="Retour au tableau de bord Socrato">
            <Image src="/logos/socrato-logo-blanc-recadre.png" alt="Logo Socrato" width={38} height={38} priority unoptimized />
            <span className="session-brand-copy">
              <span className="session-brand-name">SOCRATO</span>
              <span className="session-brand-signature">SÉANCE D’APPRENTISSAGE</span>
            </span>
          </Link>
          <div className="session-title-block">
            <h1>{heading.primaryTitle}</h1>
            {heading.contextualNotion ? <strong>{heading.contextualNotion}</strong> : null}
            <span>Période historique · {getHistoricalPeriodLabel(data.historicalPeriod)}</span>
          </div>
          <div className="session-header-actions"><ThemeToggle />{teacherPreview || classroomMode ? null : <StudentLogoutButton />}</div>
        </div>
        <div className="session-nav-row">
          <Link href={classroomMode ? "/teacher/activities/new?mode=classroom" : data.dashboardHref} className="session-back"><span aria-hidden="true">←</span> {classroomMode ? "Retour au créateur" : "Retour au tableau de bord"}</Link>
          {data.questions.length > 0 ? <section className="student-activity-progress" aria-label={`Question ${progress.current} sur ${progress.total}, progression ${progress.percent} %`}><span>{progress.current === progress.total ? `Dernière question · ${progress.current}/${progress.total}` : `Question ${progress.current}/${progress.total}`}</span><span className="student-activity-progress__track" aria-hidden="true"><span style={{ width: `${progress.percent}%` }} /></span><strong>{progress.percent}%</strong></section> : null}
        </div>
      </header>
      {persistenceMessage && !analysisUnavailable ? <div className="session-data-error" role="alert"><p>{persistenceMessage}</p></div> : null}

      <div style={developmentComposerFollowing && followingComposerBounds ? { paddingBottom: followingComposerBounds.height + 36 } : undefined} className={`session-layout${isInteractiveTimeline || isInteractiveAssociation || isInteractiveCausalChain ? " session-layout--timeline" : ""}${questionDocuments.length > 0 && !usesEmbeddedCauseDocumentBank && !usesEmbeddedAssociationDocumentBank ? " session-layout--with-documents" : ""}${isMultipleChoice && questionDocuments.length > 0 ? " session-layout--choice-with-documents" : ""}${questionDocuments.length === 0 && isMultipleChoice ? " session-layout--choice-no-documents" : ""}${isShortAnswerWithoutDocuments ? " session-layout--short-answer-no-documents" : ""}${isDevelopment ? " session-layout--development" : ""}`}>
        {isInteractiveCausalChain && question.causalChainInteraction ? (
          <InteractiveCausalChainQuestion key={question.id} question={question} operationLabel={primaryOperation?.label} initialAttempts={activeQuestionState.attemptNumber} initialHintLevel={activeQuestionState.hintLevel} onAttempt={recordObjectiveAttempt} onHint={recordObjectiveHint} onComplete={(satisfactory, attemptNumber) => { setTimelineCompleted(true); void completeObjectiveQuestion(satisfactory, attemptNumber); }} />
        ) : isInteractiveTimeline && question.timelineInteraction ? (
          <InteractiveTimelineQuestion classroomMode={classroomMode} key={question.id} question={question} operationLabel={primaryOperation?.label} initialAttempts={activeQuestionState.attemptNumber} initialHintLevel={activeQuestionState.hintLevel} onAttempt={recordObjectiveAttempt} onHint={recordObjectiveHint} onComplete={(satisfactory, attemptNumber) => { setTimelineCompleted(true); void completeObjectiveQuestion(satisfactory, attemptNumber); }} />
        ) : isInteractiveAssociation && question.associationInteraction?.categories?.length ? (
          <InteractiveCompetencyCategorizationQuestion key={question.id} question={question} operationLabel={primaryOperation?.label} initialAttempts={activeQuestionState.attemptNumber} initialHintLevel={activeQuestionState.hintLevel} onAttempt={recordObjectiveAttempt} onHint={recordObjectiveHint} onComplete={(satisfactory, attemptNumber) => { setTimelineCompleted(true); void completeObjectiveQuestion(satisfactory, attemptNumber); }} />
        ) : isInteractiveAssociation && question.associationInteraction ? (
          <InteractiveAssociationQuestion key={question.id} question={question} documents={questionDocuments} operationLabel={primaryOperation?.label} initialAttempts={activeQuestionState.attemptNumber} initialHintLevel={activeQuestionState.hintLevel} onAttempt={recordObjectiveAttempt} onHint={recordObjectiveHint} onComplete={(satisfactory, attemptNumber) => { setTimelineCompleted(true); void completeObjectiveQuestion(satisfactory, attemptNumber); }} />
        ) : <>
        <section className="question-pane" aria-labelledby="question-section-title">
          <div className="question-module">
            <div className={`question-card${isShortAnswerWithoutDocuments ? " question-card--short-no-documents" : ""}`}>
              <div className="question-card-meta">
                <h2 id="question-section-title">Question {question.number}</h2>
                {primaryOperation ? <span className="operation-chip">{primaryOperation.label}</span> : null}
              </div>
              {question.developmentContext ? <p>{question.developmentContext}</p> : null}
              <div className="question-card-heading-row">
                <h3 id="question-title">{question.prompt}</h3>
              </div>
              {isDevelopment ? (
                <div style={{ marginTop: 8 }}>
                  <p>{question.instruction.split("\n")[0]}</p>
                  <ul style={{ listStyle: "disc", paddingInlineStart: 20, marginBlockStart: 6 }}>
                    {question.instruction.split("\n").slice(1).map((instruction) => <li key={instruction}>{instruction}</li>)}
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
                    {option.imageUrl ? <button type="button" className="map-answer-expand" aria-label={`Agrandir la ${option.text.toLowerCase()}`} onClick={() => setExpandedChoice(option.label)}>Agrandir la carte</button> : null}
                    {expandedChoice === option.label && option.imageUrl ? <MapAnswerDialog imageUrl={option.imageUrl} imageAlt={option.imageAlt ?? option.text} title={option.text} completed={activeQuestionState.status === "completed"} onClose={() => setExpandedChoice(null)} onChoose={() => { setSelectedAnswer(option.label); setChoiceFeedback(null); setExpandedChoice(null); }} /> : null}
                    </div>
                  ))}
                </div>
              ) : null}
              {isMultipleChoice ? <div className="multiple-choice-actions">
                <button type="button" className="multiple-choice-check" disabled={!selectedAnswer || activeQuestionState.status === "completed"} onClick={() => void verifyMultipleChoiceAnswer()}>Vérifier ma réponse</button>
              </div> : null}
              {question.answerOptions?.some(option => option.imageCredit) ? <details className="map-source-details"><summary>Détails</summary>{[...new Set(question.answerOptions.map(option => option.imageCredit).filter(Boolean))].map(credit => <p key={credit}>{credit}</p>)}<a href="https://ouvert.canada.ca/fr/licence-du-gouvernement-ouvert-canada" target="_blank" rel="noreferrer">Consulter la licence</a></details> : null}
              {currentHint ? <p className="local-hint" role="status">{currentHint}</p> : null}
            </div>

            {isMultipleChoice ? (question.answerOptions?.some(option => option.imageUrl) ? (choiceFeedback ? renderMultipleChoiceResponse() : null) : questionDocuments.length === 0 ? renderMultipleChoiceResponse(true) : choiceFeedback ? renderMultipleChoiceResponse() : null) : (
            <div className={`conversation-frame${isDevelopment ? " development-conversation-frame" : ""}`}>

            <section id="question-conversation" ref={conversationRef} className={`conversation${developmentConversationExpanded ? " conversation--expanded" : ""}`} aria-label="Conversation avec Socrato">
            {isDevelopment && questionDocuments.length > 0 ? <div className="documentary-dossier-toolbar"><a className="documentary-dossier-link" href="#documents-title"><span aria-hidden="true">▤</span><span><strong>Dossier documentaire</strong><small>{questionDocuments.length} documents sous la conversation</small></span><span>Voir les documents ↓</span></a></div> : null}
            <div ref={messagesRegionRef} className="message-list" aria-live="polite" aria-relevant="additions">
              {messages.map((message, index) => (
                <article ref={index === messages.length - 1 ? newestMessageRef : undefined} key={message.id} className={`message message-${message.author}${message.id.startsWith("socrato-analysis-unavailable-") ? " message--analysis-error" : ""}${isDevelopment && index === 0 && message.author === "socrato" ? " message--with-writing-plan" : ""}`}>
                  <strong>{message.author === "student" ? "Toi" : "Socrato"}</strong>
                  {isDevelopment && message.author === "student" && message.arpAnnotation ? <StudentAnnotatedResponse review={message.arpAnnotation} pausedParts={arpWriting?.sourceText === message.arpAnnotation.sourceText ? arpWriting.parts : []} onShowCorrections={() => messagesRegionRef.current?.querySelectorAll<HTMLElement>(".arp-correction-review").item(0)?.scrollIntoView({ block: "start", behavior: "smooth" })} /> : null}
                  {isDevelopment && message.arpReview ? <ARPTextReview review={message.arpReview} pausedParts={arpWriting?.sourceText === message.arpReview.sourceText ? arpWriting.parts : []} onStartWriting={(elementIndex, role) => {
                    const sourceText = message.arpReview!.sourceText;
                    const partKey = `${elementIndex}:${role}`;
                    setArpWriting((current) => current?.sourceText === sourceText && current.parts.includes(partKey) ? current : { sourceText, parts: [...(current?.sourceText === sourceText ? current.parts : []), partKey] });
                  }} editable={index === latestARPReviewIndex && engineState.status !== "completed" && !pendingNextState} busy={submitting} onRevise={async (elementIndex, role, value) => {
                    const updatedText = applyARPRevision(message.arpReview!, elementIndex, role, value);
                    const analysis = await sendLocalResponse({ content: updatedText, displayContent: value.trim(), target: { messageId: message.id, elementIndex, role, value } });
                    const element = analysis?.arpAnalysis?.[elementIndex];
                    if (!element) return null;
                    const part = element[role];
                    const linkIssue = role === "reason" && element.coherence.status === "to_review" && ARP_ROLES.every((key) => element[key].status === "present");
                    const success = part.status === "present" && !linkIssue;
                    const successMessages = { affirmation: "Ton affirmation répond bien à cet élément de la question.", reason: "Ta raison explique bien ton affirmation.", evidence: "Ce fait appuie bien ton explication." };
                    const allSucceeded = analysis.pedagogicalOutcome === "satisfactory" && analysis.arpAnalysis!.every((item) => item.coherence.status === "sound" && ARP_ROLES.every((key) => item[key].status === "present"));
                    return { success, allSucceeded, feedback: success ? successMessages[role] : (linkIssue ? element.coherence.comment : part.comment) };
                  }} /> : null}
                  {!message.arpReview && !message.arpAnnotation ? <ConversationMessageContent content={index === 0 ? sectionCOpeningMessage(question.format, message.content) : message.content} revision={message.revision} /> : null}
                  {isDevelopment && index === 0 && message.author === "socrato" ? <SectionCWritingPlan key={question.id} questionId={question.id} storageKey={`socrato:section-c-plan:${data.id}:${data.activityId}:${question.id}`} /> : null}
                  {message.author === "socrato" && index === messages.length - 1 && pendingNextState ? <button type="button" className="socrato-next-question" onClick={continueAfterSocratoFeedback}>Continuer avec la question suivante →</button> : null}
                  {message.author === "socrato" && index === messages.length - 1 && analysisUnavailable ? <div className="analysis-recovery-actions">
                    {response.trim() ? <button type="button" className="socrato-next-question" disabled={submitting} onClick={() => void sendLocalResponse()}>Analyser ma réponse de nouveau</button> : null}
                    <button type="button" className="socrato-next-question" disabled={submitting} onClick={() => void continueWithoutEvaluation()}>Continuer sans accompagnement</button>
                  </div> : null}
                </article>
              ))}
              {submitting && latestARPReviewIndex < 0 ? <AnalysisWaiting label="Socrato analyse ta réponse" /> : null}
              {completionReady && engineState.summary ? <SessionCompletionLink href={completionHref} strengths={engineState.summary.strengths} consolidationTargets={engineState.summary.consolidationTargets} teacherPreview={teacherPreview} /> : null}
            </div>
            <div ref={composerSlotRef} className={`response-composer-slot${isDevelopment && latestARPReviewIndex >= 0 && !analysisUnavailable ? " response-composer-slot--arp-review" : ""}`} style={developmentComposerFollowing && followingComposerBounds ? { minHeight: followingComposerBounds.height } : undefined}>
            <form ref={composerFormRef} className={`response-composer${developmentComposerFollowing && followingComposerBounds ? " response-composer--following" : ""}`} style={developmentComposerFollowing && followingComposerBounds ? { left: followingComposerBounds.left, width: followingComposerBounds.width, bottom: `calc(${followingComposerBounds.bottom}px + env(safe-area-inset-bottom))` } : undefined} onSubmit={submitLocalResponse}>
              <div className="response-composer-shell">
                <textarea ref={responseInputRef} id="student-response" aria-label="Réponse de l’élève" value={response} onChange={(event) => setResponse(event.target.value)} rows={3} placeholder="Écris ta réponse ici…" disabled={responseUnavailable} />
                <div className="composer-toolbar">
                <button type="submit" className="composer-icon-button submit-button" disabled={sendUnavailable} aria-label="Envoyer ma réponse" title="Envoyer ma réponse">
                  <svg className="submit-arrow-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 19V5M6.5 10.5 12 5l5.5 5.5" /></svg>
                </button>
                </div>
              </div>
            </form>
            </div>
            </section>

            </div>
            )}
          </div>
        </section>

        {questionDocuments.length === 0 || usesEmbeddedCauseDocumentBank ? null : <>
        {isMultipleChoice && questionDocuments.length === 0 ? null : <div className="documents-heading">
          {isMultipleChoice && questionDocuments.length === 0 ? null : <div className="documents-heading-copy"><h2 id="documents-title" className="column-title">{isDevelopment ? "Dossier documentaire" : "Documents historiques"}</h2>{isDevelopment ? <a className="documentary-return-link" href="#question-conversation">↑ Revenir à mon texte</a> : <span />}</div>}
        </div>}
        <DocumentsPane key={question.id} documents={questionDocuments} initialDocumentId={initialDocumentId} stacked={useStackedDocuments} />
        </>}
        </>}
        {timelineCompleted && !pendingNextState && !isMultipleChoice && engineState.currentQuestionIndex < data.questions.length - 1 ? <div className="session-question-next"><button type="button" className="socrato-next-question" onClick={() => moveToQuestion(1)}>Passer à la question suivante →</button></div> : null}
        {completionReady && engineState.summary && (isInteractiveTimeline || isInteractiveAssociation || isInteractiveCausalChain) ? <section className="conversation session-completion-footer" aria-label="Conversation avec Socrato"><div className="message-list message-list--completion"><SessionCompletionLink href={completionHref} strengths={engineState.summary.strengths} consolidationTargets={engineState.summary.consolidationTargets} teacherPreview={teacherPreview} /></div></section> : null}
      </div>
    </main>
  );
}

type TimelineInteraction = NonNullable<LearningSessionQuestion["timelineInteraction"]>;
type AssociationInteraction = NonNullable<LearningSessionQuestion["associationInteraction"]>;
type CausalChainInteraction = NonNullable<LearningSessionQuestion["causalChainInteraction"]>;

function SessionCompletionLink({ href, strengths, consolidationTargets, teacherPreview }: { href: string; strengths: string[]; consolidationTargets: string[]; teacherPreview: boolean }) {
  return <article className="message message-socrato local-session-summary" aria-label="Activité terminée"><strong>Socrato</strong><h3><span aria-hidden="true">🌿</span> Ton bilan est prêt</h3><p>Bravo, tu as terminé l’activité. Tu peux maintenant consulter le bilan de ton travail.</p>{teacherPreview ? <details className="preview-session-bilan"><summary>Consulter mon bilan</summary><div><h4>Points forts</h4>{strengths.length ? <ul>{strengths.map((strength) => <li key={strength}>{strength}</li>)}</ul> : <p>Les réponses attendues ont été mobilisées avec succès.</p>}<h4>Éléments à consolider</h4>{consolidationTargets.length ? <ul>{consolidationTargets.map((target) => <li key={target}>{target}</li>)}</ul> : <p>Aucun élément prioritaire à consolider.</p>}</div></details> : <Link href={href}>Consulter mon bilan</Link>}</article>;
}

type ObjectiveQuestionProps = {
  question: LearningSessionQuestion;
  operationLabel?: string;
  initialAttempts: number;
  initialHintLevel: number;
  onAttempt: (attemptNumber: number) => void;
  onHint: () => void;
  onComplete: (satisfactory: boolean, attemptNumber: number) => void;
};

function normalizeShortAnswer(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ").replace(/[^a-zA-Z0-9\s]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
}

function InteractiveCausalChainQuestion({ question, operationLabel, initialAttempts, initialHintLevel, onAttempt, onHint, onComplete }: ObjectiveQuestionProps) {
  const interaction = question.causalChainInteraction as CausalChainInteraction;
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [attempts, setAttempts] = useState(initialAttempts);
  const [completed, setCompleted] = useState(false);
  const [showHint, setShowHint] = useState(initialHintLevel > 0);
  const [feedback, setFeedback] = useState("Complète les six maillons de gauche à droite.");
  const [stepsToReview, setStepsToReview] = useState<string[]>([]);
  const answered = interaction.steps.filter(({ id }) => answers[id]?.trim()).length;

  function isCorrect(step: CausalChainInteraction["steps"][number]) {
    const answer = normalizeShortAnswer(answers[step.id] ?? "");
    if (step.id === "gr-chain-1849-law" && ((answer.includes("loi") && answer.includes("indemni")) || (answer.includes("indemni") && answer.includes("rebellion")))) return true;
    if (step.id === "gr-chain-instability" && answer.includes("instabilit") && (answer.includes("politique") || answer.includes("minister"))) return true;
    return step.acceptedAnswers.some((accepted) => { const expected = normalizeShortAnswer(accepted); return answer.includes(expected) || expected.includes(answer); });
  }

  function verify() {
    const correctCount = interaction.steps.filter(isCorrect).length;
    const nextAttempt = attempts + 1; setAttempts(nextAttempt); onAttempt(nextAttempt);
    if (correctCount === interaction.steps.length) { setStepsToReview([]); setCompleted(true); setFeedback("Bravo! Les six maillons forment la bonne chaîne de causalité."); onComplete(true, nextAttempt); return; }
    setStepsToReview(interaction.steps.filter((step) => !isCorrect(step)).map(({ id }) => id));
    if (nextAttempt >= 2) { setAnswers(Object.fromEntries(interaction.steps.map((step) => [step.id, step.expectedAnswer]))); setCompleted(true); setFeedback(`${correctAnswerCount(correctCount, interaction.steps.length, true)} Socrato affiche maintenant la chaîne attendue.`); onComplete(false, nextAttempt); return; }
    setFeedback(`${correctAnswerCount(correctCount, interaction.steps.length)} Revois les maillons avant de vérifier une deuxième fois.`);
  }

  return <section className="causal-chain-question" aria-labelledby="causal-chain-title">
    <header className="timeline-question__header"><div><p>Gouvernement responsable · Politique</p>{operationLabel ? <span className="operation-chip">{operationLabel}</span> : null}<h2 id="causal-chain-title">{question.prompt}</h2><span>{answered} réponse{answered > 1 ? "s" : ""} sur {interaction.steps.length}</span></div></header>
    {showHint ? <p className="timeline-question__hint" role="status">{question.localHint}</p> : null}
    <div className="causal-chain-track">{interaction.steps.map((step, index) => <div className="causal-chain-link" key={step.id}><article><span>{step.date}</span><h3>{step.prompt}</h3><label><span>{step.placeholder}</span><input value={answers[step.id] ?? ""} disabled={completed} onChange={(event) => setAnswers((current) => ({ ...current, [step.id]: event.target.value }))} placeholder="Écris ta réponse…" /></label></article>{index < interaction.steps.length - 1 ? <span className="causal-chain-arrow" aria-hidden="true">→</span> : null}</div>)}</div>
    {stepsToReview.length > 0 ? <aside className="causal-chain-socrato-help" role="status" aria-live="polite"><strong>Socrato</strong><p>Tu as déjà trouvé une partie de la chaîne. Reprends seulement les maillons suivants :</p><ul>{stepsToReview.map((stepId) => <li key={stepId}>{stepId === "gr-chain-1849-law" ? "Pour la loi de 1849, cherche les mots qui relient une indemnité aux Rébellions." : stepId === "gr-chain-instability" ? "Pour 1854–1864, nomme le problème politique créé par les changements fréquents de ministère." : stepId === "gr-chain-cause" ? "Demande-toi pourquoi un ministère perd l’appui nécessaire dans les deux sections." : `Relis le maillon « ${interaction.steps.find(({ id }) => id === stepId)?.prompt ?? "à corriger"} » et précise le fait historique demandé.`}</li>)}</ul><p>{completed ? "La chaîne attendue est maintenant affichée afin que tu puisses comparer chaque lien avec ta réponse." : "Tu peux corriger ces réponses, puis vérifier une deuxième fois."}</p></aside> : null}
    <footer className="timeline-question__footer"><p role="status" aria-live="polite"><strong>Socrato</strong>{feedback}</p><button type="button" disabled={answered !== interaction.steps.length || completed} onClick={verify}>{completed ? "Réponse vérifiée" : attempts ? "Vérifier ma deuxième tentative" : "Vérifier mes réponses"}</button></footer>
  </section>;
}

function InteractiveAssociationQuestion({ question, documents, operationLabel, initialAttempts, initialHintLevel, onAttempt, onHint, onComplete }: ObjectiveQuestionProps & { documents: LearningSessionDocument[] }) {
  const interaction = question.associationInteraction as AssociationInteraction;
  const hasDocumentItems = interaction.items.some(({ documentId }) => Boolean(documentId));
  const causeDocuments = interaction.causeDocuments ?? [];
  const causeTargets = interaction.causeTargets ?? [];
  const hasCauseLayer = causeDocuments.length > 0 && causeTargets.length > 0;
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [causeAssignments, setCauseAssignments] = useState<Record<string, string>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [selectedCauseDocumentId, setSelectedCauseDocumentId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState(() => {
    if (causeDocuments.length) return `Commence par placer les ${interaction.items.length} mouvements sur les trajets en pointillés.`;
    if (hasDocumentItems) return "Sélectionne un document, puis le concept qu’il illustre.";
    return "Sélectionne un élément, puis l’emplacement auquel il correspond.";
  });
  const [attempts, setAttempts] = useState(initialAttempts);
  const [completed, setCompleted] = useState(false);
  const [showHint, setShowHint] = useState(initialHintLevel > 0);
  const [expandedItemId, setExpandedItemId] = useState<string | null>(null);
  const [expandedCauseDocumentId, setExpandedCauseDocumentId] = useState<string | null>(null);
  const [causeDocumentImageZoom, setCauseDocumentImageZoom] = useState(1);
  const causeDocumentCloseButtonRef = useRef<HTMLButtonElement>(null);
  const [reviewDialogOpen, setReviewDialogOpen] = useState(false);
  const reviewDialogCloseButtonRef = useRef<HTMLButtonElement>(null);
  const itemById = new Map(interaction.items.map((item) => [item.id, item]));
  const assignedItemIds = new Set(Object.values(assignments));
  const causeDocumentById = new Map(causeDocuments.map((document) => [document.documentId, document]));
  const learningDocumentById = new Map(documents.map((document) => [document.id, document]));
  const expandedCauseReference = causeDocuments.find(({ documentId }) => documentId === expandedCauseDocumentId);
  const expandedCauseDocumentBase = expandedCauseDocumentId ? learningDocumentById.get(expandedCauseDocumentId) : undefined;
  const expandedCauseDocument = expandedCauseReference && expandedCauseDocumentBase ? { ...expandedCauseDocumentBase, displayOrder: expandedCauseReference.number } : null;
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
    if (!expandedCauseDocumentId) return;
    causeDocumentCloseButtonRef.current?.focus();
    function closeOnEscape(event: KeyboardEvent) { if (event.key === "Escape") setExpandedCauseDocumentId(null); }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [expandedCauseDocumentId]);

  useEffect(() => {
    if (!reviewDialogOpen) return;
    reviewDialogCloseButtonRef.current?.focus();
    function closeOnEscape(event: KeyboardEvent) { if (event.key === "Escape") setReviewDialogOpen(false); }
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [reviewDialogOpen]);

  function assign(targetId: string, itemId = selectedItemId) {
    if (!itemId || completed || reviewDialogOpen) return;
    setAssignments((current) => ({ ...Object.fromEntries(Object.entries(current).filter(([, value]) => value !== itemId)), [targetId]: itemId }));
    setSelectedItemId(null);
    setFeedback(hasCauseLayer ? "Mouvement placé. Continue avec les autres trajets, puis associe les documents-causes." : hasDocumentItems ? `Document placé. Continue jusqu’à ce que les ${interaction.targets.length} concepts soient complétés.` : `Association placée. Continue jusqu’à ce que les ${interaction.targets.length} associations soient complétées.`);
  }
  function assignCause(targetId: string, documentId = selectedCauseDocumentId) {
    if (!documentId || completed || reviewDialogOpen) return;
    setCauseAssignments((current) => ({ ...Object.fromEntries(Object.entries(current).filter(([, value]) => value !== documentId)), [targetId]: documentId }));
    setSelectedCauseDocumentId(null);
    setFeedback("Document-cause placé. Vérifie que son indice explique bien le mouvement associé.");
  }
  function beginDrag(event: ReactDragEvent<HTMLElement>, itemId: string) { event.dataTransfer.setData("text/plain", `movement:${itemId}`); setSelectedItemId(itemId); }
  function beginCauseDrag(event: ReactDragEvent<HTMLElement>, documentId: string) { event.dataTransfer.setData("text/plain", `cause:${documentId}`); setSelectedCauseDocumentId(documentId); }
  function droppedMovement(payload: string) { return payload.startsWith("movement:") ? payload.slice("movement:".length) : payload; }
  function verify() {
    const correctMovementCount = interaction.targets.filter((target) => assignments[target.id] === target.correctItemId).length;
    const correctCauseCount = causeTargets.filter((target) => causeAssignments[target.id] === target.correctDocumentId).length;
    const correctCount = correctMovementCount + correctCauseCount;
    const expectedCount = interaction.targets.length + causeTargets.length;
    const nextAttempt = attempts + 1; setAttempts(nextAttempt); onAttempt(nextAttempt);
    if (correctCount === expectedCount) { setReviewDialogOpen(false); setCompleted(true); setFeedback(hasCauseLayer ? `Bravo! Les ${interaction.items.length} mouvements et leurs ${causeDocuments.length} causes sont placés correctement.` : hasMapLayout ? `Bravo! Les ${interaction.targets.length} éléments sont placés dans la bonne zone de la carte.` : hasDocumentItems ? `Bravo! Les ${interaction.targets.length} documents sont associés au bon concept.` : `Bravo! Les ${interaction.targets.length} éléments sont associés à la bonne description.`); onComplete(true, nextAttempt); return; }
    if (nextAttempt >= 2) { setReviewDialogOpen(false); setAssignments(Object.fromEntries(interaction.targets.map((target) => [target.id, target.correctItemId]))); setCauseAssignments(Object.fromEntries(causeTargets.map((target) => [target.id, target.correctDocumentId]))); setCompleted(true); setFeedback(`${correctAnswerCount(correctCount, expectedCount, true)} Socrato affiche maintenant les associations attendues.`); onComplete(false, nextAttempt); return; }
    const movementNeedsReview = correctMovementCount < interaction.targets.length;
    const causeNeedsReview = correctCauseCount < causeTargets.length;
    const reviewHint = hasCauseLayer
      ? movementNeedsReview && causeNeedsReview
        ? "Revois les trajets sur la carte, puis relis les indices des documents-causes."
        : movementNeedsReview
          ? "Revois les trajets et les régions indiquées sur la carte."
          : "Les mouvements sont bien placés. Relis les documents-causes et vérifie quel déplacement chacun permet d’expliquer."
      : hasMapLayout
        ? "Observe attentivement les régions de la carte."
        : useCompactDateLayout
          ? "Compare les éléments et les années auxquels tu les as associés."
          : hasDocumentItems
            ? "Relis les indices dans chaque document et compare-les aux quatre concepts."
            : "Relis attentivement chaque description.";
    const nextFeedback = `${correctAnswerCount(correctCount, expectedCount)} ${reviewHint} Ferme ce message pour corriger tes associations.`;
    setFeedback(nextFeedback);
    setReviewDialogOpen(true);
  }

  function renderAssociationItem(item: AssociationInteraction["items"][number]) {
    const document = item.documentId ? learningDocumentById.get(item.documentId) : undefined;
    if (document) {
      const documentNumber = interaction.items.findIndex(({ id }) => id === item.id) + 1;
      return <article className="association-document-choice" key={item.id} draggable={!completed} onDragStart={(event) => beginDrag(event, item.id)}>
        <button className="association-document-select" type="button" aria-pressed={selectedItemId === item.id} onClick={() => { setSelectedItemId(item.id); setCauseDocumentImageZoom(1); setExpandedItemId(item.id); }}>
          <span className="association-document-choice__meta"><strong>Document {documentNumber}</strong><small>{document.dateLabel}</small></span>
          {document.content.kind === "historical_excerpt" ? <span className="association-document-choice__excerpt">« {document.content.excerpt} »</span> : document.content.kind === "historical_image" ? <Image className="association-document-choice__image" src={document.content.localSrc} alt={document.content.alt} width={600} height={380} sizes="(max-width: 760px) 88vw, 42vw" draggable={false} unoptimized /> : null}
          <span className="association-document-choice__author">{document.authorLabel}</span>
        </button>
        <button className="association-document-expand" type="button" aria-label={`Agrandir le document ${documentNumber}`} onClick={() => { setSelectedItemId(item.id); setCauseDocumentImageZoom(1); setExpandedItemId(item.id); }}><span aria-hidden="true">⤢</span> Agrandir</button>
      </article>;
    }
    if (item.imageUrl) return <div className="association-image-choice" key={item.id} draggable={!completed} onDragStart={(event) => beginDrag(event, item.id)}><button className="association-image-select" type="button" aria-pressed={selectedItemId === item.id} onClick={() => setSelectedItemId(item.id)}><Image src={item.imageUrl} alt={item.imageAlt ?? item.label} width={460} height={350} sizes="(max-width: 620px) 44vw, 22vw" draggable={false} unoptimized /><span>{item.label}</span></button><button className="association-image-expand" type="button" aria-label={`Agrandir ${item.label}`} onClick={() => setExpandedItemId(item.id)}><span aria-hidden="true">⤢</span> Agrandir</button></div>;
    return <button key={item.id} type="button" draggable={!completed} aria-pressed={selectedItemId === item.id} onDragStart={(event) => beginDrag(event, item.id)} onClick={() => setSelectedItemId(item.id)}><span>{item.label}</span></button>;
  }

  return <section className={`association-question${question.id === "question:industrie-forestiere:association-bois-marches" ? " association-question--forestry-markets" : ""}${useCompactDateLayout ? " association-question--compact-dates association-question--date-timeline" : ""}${hasMapLayout ? " association-question--map" : ""}${hasDocumentItems ? " association-question--documents" : ""}`} aria-labelledby="association-question-title">
    <header className="timeline-question__header"><div><div className="association-question__meta"><p>Question {question.number}</p>{operationLabel ? <span className="operation-chip">{operationLabel}</span> : null}</div><h2 id="association-question-title">{question.prompt}</h2>{hasDocumentItems && question.instruction && question.instruction !== question.prompt ? <p className="association-question__intro">{question.instruction}</p> : null}</div></header>
    {showHint ? <p className="timeline-question__hint" role="status">{question.localHint}</p> : null}
    <section className={`association-pool${hasImageItems ? " association-pool--images" : ""}${hasDocumentItems ? " association-pool--documents" : ""}${hasCauseLayer ? " migration-movement-pool" : ""}`} aria-labelledby="association-pool-title">{hasCauseLayer ? <header className="migration-step-heading"><span>A</span><h3 id="association-pool-title">Place les mouvements migratoires</h3></header> : <h3 id="association-pool-title">{hasDocumentItems ? "Documents à associer" : "Éléments à associer"}</h3>}<div>{interaction.items.filter(({ id }) => !assignedItemIds.has(id)).map(renderAssociationItem)}</div></section>
    {hasMapLayout && interaction.map ? <div className={`association-map-board${hasCauseLayer ? " migration-map-board" : ""}`}><Image className="association-map-image" src={interaction.map.imageUrl} alt={interaction.map.imageAlt} width={1600} height={1220} unoptimized />{interaction.targets.map((target) => { const item = itemById.get(assignments[target.id]); const zone = target.zone; if (!zone) return null; return <article className={`association-map-zone association-map-zone--${target.id}`} key={target.id} style={{ left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.width}%`, height: `${zone.height}%` }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); assign(target.id, droppedMovement(event.dataTransfer.getData("text/plain"))); }}><span>{target.label}</span>{item ? <button className="association-map-date" type="button" disabled={completed || reviewDialogOpen} onClick={() => setAssignments((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== target.id)))}>{item.label}<small>{completed ? "" : "Retirer"}</small></button> : <button className="association-map-drop" type="button" disabled={!selectedItemId || completed || reviewDialogOpen} aria-label={hasCauseLayer ? `Emplacement : ${target.description}` : undefined} onClick={() => assign(target.id)}>{selectedItemId ? "Déposer ici" : hasCauseLayer ? "" : interaction.map?.dropLabel ?? "Date"}</button>}</article>; })}{causeTargets.map((target) => { const documentReference = causeDocumentById.get(causeAssignments[target.id]); const zone = target.zone; return <article className="migration-cause-target" key={target.id} style={{ left: `${zone.x}%`, top: `${zone.y}%`, width: `${zone.width}%`, height: `${zone.height}%` }} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); const payload = event.dataTransfer.getData("text/plain"); if (payload.startsWith("cause:")) assignCause(target.id, payload.slice("cause:".length)); }}><span>{target.label}</span><button type="button" disabled={completed || reviewDialogOpen || (!documentReference && !selectedCauseDocumentId)} aria-label={documentReference ? `Document ${documentReference.number} placé comme cause; retirer` : "Déposer le numéro du document-cause"} onClick={() => documentReference ? setCauseAssignments((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== target.id))) : assignCause(target.id)}>{documentReference?.number ?? "?"}</button></article>; })}</div> : null}
    {hasCauseLayer ? <section className="migration-document-bank" aria-labelledby="migration-document-bank-title"><header><div className="migration-step-heading"><span>B</span><h3 id="migration-document-bank-title">Associe les documents-causes</h3></div><p>Lis chaque document, puis déplace seulement son numéro dans un cercle « Cause ».</p></header><div>{causeDocuments.map((reference) => { const document = learningDocumentById.get(reference.documentId); if (!document) return null; const assigned = Object.values(causeAssignments).includes(reference.documentId); const expandDocument = () => { setCauseDocumentImageZoom(1); setExpandedCauseDocumentId(reference.documentId); }; return <article className={`migration-document-card${assigned ? " migration-document-card--assigned" : ""}`} key={reference.documentId} onClick={(event) => { if ((event.target as HTMLElement).closest("button, details, a")) return; expandDocument(); }}><button className="migration-document-number" type="button" draggable={!completed} aria-pressed={selectedCauseDocumentId === reference.documentId} aria-label={`Sélectionner le document ${reference.number} comme cause`} onDragStart={(event) => beginCauseDrag(event, reference.documentId)} onClick={() => setSelectedCauseDocumentId(reference.documentId)}>{reference.number}</button><div className="migration-document-card__content"><div><span>Document {reference.number}</span><small>{document.dateLabel}</small></div>{document.content.kind === "historical_excerpt" ? <blockquote>{document.content.excerpt}</blockquote> : document.content.kind === "historical_image" ? <figure><Image src={document.content.localSrc} alt={document.content.alt} width={320} height={190} sizes="(max-width: 760px) 42vw, 250px" draggable={false} unoptimized /><figcaption>{document.content.visibleCaption ?? document.content.description}</figcaption></figure> : null}<div className="migration-document-card__actions"><button className="expand-document migration-document-expand" type="button" aria-haspopup="dialog" onClick={expandDocument}><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg>Agrandir</button><details><summary>Source et droits</summary><p>{document.sourceLabel}</p><p>{document.rightsLabel}</p></details></div></div></article>; })}</div></section> : null}
    <div className={`association-targets${hasImageTargets ? " association-targets--maps" : ""}${hideTargetLabels ? " association-targets--without-labels" : ""}${hasDescriptiveTargetLabels ? " association-targets--descriptive-labels" : ""}${useCompactDateLayout ? ` association-targets--date-timeline association-targets--count-${interaction.targets.length}` : ""}`} role={useCompactDateLayout ? "list" : undefined} aria-label={useCompactDateLayout ? "Ligne du temps de l’expansion territoriale du Canada" : undefined}>{interaction.targets.map((target, index) => {
      const item = itemById.get(assignments[target.id]);
      const assignedDocument = item?.documentId ? learningDocumentById.get(item.documentId) : undefined;
      const removeAssignedItem = () => setAssignments((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== target.id)));
      return <article role={useCompactDateLayout ? "listitem" : undefined} key={target.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); assign(target.id, droppedMovement(event.dataTransfer.getData("text/plain"))); }}>
        <span>{target.label ?? index + 1}</span>
        {target.description !== target.label ? <p>{target.description}</p> : null}
        {target.imageUrl ? <Image className="association-target-image" src={target.imageUrl} alt={target.imageAlt ?? target.description} width={920} height={700} sizes="(max-width: 760px) 92vw, 44vw" unoptimized /> : null}
        {item ? assignedDocument ? <div className="association-assigned-document">
          <button className="association-assigned-document__preview" type="button" aria-label={`Agrandir ${item.label}`} onClick={() => { setCauseDocumentImageZoom(1); setExpandedItemId(item.id); }}>
            <span className="association-assigned-document__meta"><strong>{item.label}</strong><small>{assignedDocument.dateLabel}</small></span>
            {assignedDocument.content.kind === "historical_excerpt" ? <span className="association-assigned-document__excerpt">« {assignedDocument.content.excerpt} »</span> : assignedDocument.content.kind === "historical_image" ? <Image className="association-assigned-document__image" src={assignedDocument.content.localSrc} alt={assignedDocument.content.alt} width={460} height={270} sizes="(max-width: 800px) 80vw, 32vw" draggable={false} unoptimized /> : <span className="association-assigned-document__excerpt">{assignedDocument.title}</span>}
            <span className="association-assigned-document__source">{assignedDocument.sourceLabel}</span>
          </button>
          {!completed ? <button className="association-assigned-document__remove" type="button" onClick={removeAssignedItem}>Retirer</button> : null}
        </div> : <><button className={`association-assigned-item${item.imageUrl ? " association-assigned-item--image" : ""}`} type="button" disabled={completed} onClick={removeAssignedItem}>{item.imageUrl ? <Image src={item.imageUrl} alt={item.imageAlt ?? item.label} width={460} height={350} sizes="(max-width: 620px) 70vw, 22vw" draggable={false} unoptimized /> : null}<span>{item.label}</span><small>{completed ? "" : "Retirer"}</small></button>{item.imageUrl ? <button className="association-placed-expand" type="button" aria-label={`Agrandir ${item.label}`} onClick={() => setExpandedItemId(item.id)}><span aria-hidden="true">⤢</span> Agrandir</button> : null}</> : <button type="button" disabled={!selectedItemId || completed} onClick={() => assign(target.id)}>{selectedItemId ? "Déposer ici" : "Choisis un élément"}</button>}
      </article>;
    })}</div>
    {reviewDialogOpen ? <div className="association-feedback-dialog-backdrop" role="presentation"><section className="association-feedback-dialog" role="dialog" aria-modal="true" aria-labelledby="association-feedback-dialog-title" aria-describedby="association-feedback-dialog-message"><span>Socrato</span><h3 id="association-feedback-dialog-title">Quelques associations sont à revoir</h3><p id="association-feedback-dialog-message">{feedback}</p><button ref={reviewDialogCloseButtonRef} type="button" onClick={() => setReviewDialogOpen(false)}>Fermer et corriger mes réponses</button></section></div> : null}
    <footer className="timeline-question__footer"><p role="status" aria-live="polite"><strong>Socrato</strong>{feedback}</p><button type="button" disabled={Object.keys(assignments).length !== interaction.targets.length || (hasCauseLayer && Object.keys(causeAssignments).length !== causeTargets.length) || completed || reviewDialogOpen} onClick={verify}>{completed ? "Réponse vérifiée" : attempts ? "Vérifier ma deuxième tentative" : "Vérifier mes réponses"}</button></footer>
    {expandedCauseDocument ? <div className="document-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExpandedCauseDocumentId(null); }}><section className="document-modal" role="dialog" aria-modal="true" aria-labelledby="expanded-document-title"><button ref={causeDocumentCloseButtonRef} type="button" className="close-document" onClick={() => setExpandedCauseDocumentId(null)} aria-label="Fermer la vue agrandie">×</button><DocumentContent document={expandedCauseDocument} expanded hideHeadingLabel imageZoom={causeDocumentImageZoom} onImageZoomChange={setCauseDocumentImageZoom} /></section></div> : null}
    {expandedItemDocument ? <div className="document-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExpandedItemId(null); }}><section className="document-modal" role="dialog" aria-modal="true" aria-labelledby="expanded-association-document-title"><button type="button" className="close-document" onClick={() => setExpandedItemId(null)} aria-label="Fermer la vue agrandie">×</button><div id="expanded-association-document-title" className="sr-only">{expandedItemDocument.title}</div><DocumentContent document={expandedItemDocument} expanded hideHeadingLabel imageZoom={causeDocumentImageZoom} onImageZoomChange={setCauseDocumentImageZoom} /></section></div> : expandedItem?.imageUrl ? <div className="association-image-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setExpandedItemId(null); }}><section className="association-image-modal" role="dialog" aria-modal="true" aria-label={`${expandedItem.label} agrandie`}><button className="association-image-modal__close" type="button" onClick={() => setExpandedItemId(null)}>Fermer <span aria-hidden="true">×</span></button><div className="association-image-modal__image" role="img" aria-label={expandedItem.imageAlt ?? expandedItem.label} style={{ backgroundImage: `url("${expandedItem.imageUrl}")` }} /><strong>{expandedItem.label}</strong></section></div> : null}
  </section>;
}

function InteractiveCompetencyCategorizationQuestion({ question, operationLabel, initialAttempts, initialHintLevel, onAttempt, onHint, onComplete }: ObjectiveQuestionProps) {
  const interaction = question.associationInteraction as AssociationInteraction;
  const categories = interaction.categories ?? [];
  const [placements, setPlacements] = useState<Record<string, string>>({});
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState("Déplace chaque étiquette dans la bonne catégorie.");
  const [attempts, setAttempts] = useState(initialAttempts);
  const [completed, setCompleted] = useState(false);
  const [showHint, setShowHint] = useState(initialHintLevel > 0);
  const itemById = new Map(interaction.items.map((item) => [item.id, item]));
  const unplacedItems = interaction.items.filter(({ id }) => !placements[id]);

  function place(itemId: string | null, categoryId: string) {
    if (!itemId || completed) return;
    setPlacements((current) => ({ ...current, [itemId]: categoryId }));
    setSelectedItemId(null);
    setFeedback("Étiquette placée. Continue jusqu’à ce que toutes les étiquettes soient classées.");
  }

  function beginDrag(event: ReactDragEvent<HTMLElement>, itemId: string) {
    event.dataTransfer.setData("text/plain", itemId);
    setSelectedItemId(itemId);
  }

  function verify() {
    const correctCount = categories.reduce((count, category) => count + category.correctItemIds.filter((itemId) => placements[itemId] === category.id).length, 0);
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    onAttempt(nextAttempt);
    if (correctCount === interaction.items.length) {
      setCompleted(true);
      setFeedback(interaction.tension ? "Bravo! Toutes les étiquettes sont classées correctement. Observe maintenant la zone de tension." : "Bravo! Toutes les étiquettes sont classées correctement.");
      onComplete(true, nextAttempt);
      return;
    }
    if (nextAttempt >= 2) {
      setPlacements(Object.fromEntries(categories.flatMap((category) => category.correctItemIds.map((itemId) => [itemId, category.id]))));
      setCompleted(true);
      setFeedback(`${correctCount} étiquette${correctCount > 1 ? "s" : ""} sur ${interaction.items.length} ${correctCount > 1 ? "étaient correctes" : "était correcte"}. Socrato affiche maintenant le classement attendu.`);
      onComplete(false, nextAttempt);
      return;
    }
    setFeedback(`${correctCount} étiquette${correctCount > 1 ? "s sont bien classées" : " est bien classée"} sur ${interaction.items.length}. Relis le titre et la description de chaque catégorie avant ta deuxième tentative.`);
  }

  return <section className="association-question competency-categorization" aria-labelledby="competency-categorization-title">
    <header className="timeline-question__header"><div><div className="association-question__meta"><p>Question {question.number} · Classement interactif</p>{operationLabel ? <span className="operation-chip">{operationLabel}</span> : null}</div><h2 id="competency-categorization-title">{question.prompt}</h2><span>{Object.keys(placements).length} étiquette{Object.keys(placements).length > 1 ? "s" : ""} sur {interaction.items.length}</span></div></header>
    {showHint ? <p className="timeline-question__hint" role="status">{question.localHint}</p> : null}
    <section className="association-pool competency-pool" aria-labelledby="competency-pool-title"><h3 id="competency-pool-title">Étiquettes à classer</h3><p>Sélectionne une étiquette ou fais-la glisser dans la bonne colonne.</p><div>{unplacedItems.map((item) => <button key={item.id} type="button" draggable={!completed} aria-pressed={selectedItemId === item.id} onDragStart={(event) => beginDrag(event, item.id)} onClick={() => setSelectedItemId(item.id)}>{item.label}</button>)}</div>{unplacedItems.length === 0 ? <strong className="competency-pool__empty">Toutes les étiquettes sont placées.</strong> : null}</section>
    <div className={interaction.chronologicalAnchor ? "chronology-classification-scroll" : undefined}><div className={`competency-classification-table${interaction.chronologicalAnchor ? " competency-classification-table--chronology" : ""}`} role="table" aria-label="Tableau de classement des étiquettes">{categories.map((category) => {
      const placedItems = interaction.items.filter(({ id }) => placements[id] === category.id);
      return <section className="competency-category" role="rowgroup" key={category.id} onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); place(event.dataTransfer.getData("text/plain"), category.id); }}>
        <header role="columnheader">{!interaction.chronologicalAnchor && category.articleLabel ? <span>{category.articleLabel}</span> : null}<h3>{category.label}</h3><p>{category.description}</p></header>
        <div className="competency-category__dropzone" role="cell" aria-label={`Étiquettes classées sous ${category.label}`}>
          {placedItems.map((item) => <button key={item.id} type="button" disabled={completed} onClick={() => setPlacements((current) => Object.fromEntries(Object.entries(current).filter(([itemId]) => itemId !== item.id)))}>{item.label}<small>{completed ? "" : "Retirer"}</small></button>)}
          {placedItems.length === 0 ? <p>Aucune étiquette placée.</p> : null}
          <button className="competency-category__place" type="button" disabled={!selectedItemId || completed} onClick={() => place(selectedItemId, category.id)}>{selectedItemId ? `Déposer « ${itemById.get(selectedItemId)?.label ?? "cette étiquette"} » ici` : "Choisis d’abord une étiquette"}</button>
        </div>
      </section>;
    })}{interaction.chronologicalAnchor ? <div className="chronology-classification-anchor" role="rowgroup"><div role="cell"><strong>{interaction.chronologicalAnchor.year}</strong><span>{interaction.chronologicalAnchor.label}</span></div></div> : null}</div></div>
    {completed && interaction.correction ? <aside className="competency-tension competency-tension--revealed"><h3>Corrigé</h3><p>{interaction.correction}</p></aside> : null}
    {interaction.tension ? <aside className={`competency-tension${completed ? " competency-tension--revealed" : ""}`}><span>À expliquer après le classement</span><h3>{interaction.tension.title}</h3><p><strong>{interaction.tension.prompt}</strong></p>{completed ? <p>{interaction.tension.explanation}</p> : <p>L’explication apparaîtra lorsque le tableau aura été vérifié.</p>}</aside> : null}
    <footer className="timeline-question__footer"><p role="status" aria-live="polite"><strong>Socrato</strong>{feedback}</p><button type="button" disabled={Object.keys(placements).length !== interaction.items.length || completed} onClick={verify}>{completed ? "Classement vérifié" : attempts ? "Vérifier ma deuxième tentative" : "Vérifier le tableau"}</button></footer>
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
    <div className="map-answer-dialog__image"><Image src={imageUrl} alt={imageAlt} width={4096} height={3366} sizes="95vw" unoptimized /></div>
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

function InteractiveTimelineQuestion({ question, operationLabel, initialAttempts, initialHintLevel, onAttempt, onHint, onComplete, classroomMode = false }: ObjectiveQuestionProps & { classroomMode?: boolean }) {
  const interaction = question.timelineInteraction as TimelineInteraction;
  const shuffledEntries = useMemo(() => {
    const order = interaction.entries.length === 7 ? [2, 6, 0, 4, 1, 5, 3] : [2, 5, 0, 4, 1, 3];
    return order.flatMap((index) => interaction.entries[index] ? [interaction.entries[index]] : []);
  }, [interaction.entries]);
  const [assignments, setAssignments] = useState<Record<string, string>>({});
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [attempts, setAttempts] = useState(initialAttempts);
  const [feedback, setFeedback] = useState("Sélectionne une carte, puis choisis sa date.");
  const [showHint, setShowHint] = useState(initialHintLevel > 0);
  const [completed, setCompleted] = useState(false);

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
    if (!entryId || completed) return;
    setSelectedEntryId(entryId);
    setAssignments((current) => {
      const withoutDragged = Object.fromEntries(Object.entries(current).filter(([, currentEntryId]) => currentEntryId !== entryId));
      return { ...withoutDragged, [date]: entryId };
    });
    setFeedback(`Carte placée. Continue jusqu’à ce que les ${interaction.dates.length} dates soient complétées.`);
  }

  function verifyTimeline() {
    if (placedCount !== interaction.dates.length || completed) return;
    const correctCount = interaction.dates.filter((date) => entryById.get(assignments[date])?.date === date).length;
    const nextAttempt = attempts + 1;
    setAttempts(nextAttempt);
    onAttempt(nextAttempt);
    if (correctCount === interaction.dates.length) {
      setCompleted(true);
      setFeedback(`Bravo! Les ${interaction.dates.length} événements sont placés dans le bon ordre chronologique.`);
      onComplete(true, nextAttempt);
      return;
    }
    if (nextAttempt >= 2) {
      setAssignments(Object.fromEntries(interaction.entries.map((entry) => [entry.date, entry.id])));
      setCompleted(true);
      setFeedback(`${correctAnswerCount(correctCount, interaction.dates.length, true)} Socrato affiche maintenant l’ordre attendu pour te permettre de le revoir.`);
      onComplete(false, nextAttempt);
      return;
    }
    setFeedback(`${correctAnswerCount(correctCount, interaction.dates.length)} ${question.localHint}`);
  }

  function revealTimelineAnswer() {
    setAssignments(Object.fromEntries(interaction.entries.map((entry) => [entry.date, entry.id])));
    setCompleted(true);
    setFeedback(`Voici la réponse attendue. Les ${interaction.dates.length} événements sont maintenant placés dans le bon ordre chronologique.`);
  }

  return <section className="timeline-question" data-slot-count={interaction.dates.length} aria-labelledby="timeline-question-title">
    <header className="timeline-question__header"><div><div className="association-question__meta"><p>Question {question.number}</p>{operationLabel ? <span className="operation-chip">{operationLabel}</span> : null}</div><h2 id="timeline-question-title">{question.prompt}</h2><span>{question.instruction}</span></div></header>
    {showHint ? <p className="timeline-question__hint" role="status">{question.localHint}</p> : null}
    <div className="timeline-question__dates" aria-label="Dates de la ligne du temps">{interaction.dates.map((date) => {
      const entry = entryById.get(assignments[date]);
      return <div key={date} className={`timeline-date-slot${entry ? " is-filled" : ""}`} onDragOver={(event) => event.preventDefault()} onDrop={(event) => dropOnDate(event, date)}>
        <strong>{date}</strong><span className="timeline-date-marker" aria-hidden="true" />
        {entry ? <article className="timeline-placed-card" draggable={!completed} onDragStart={(event) => beginDrag(event, entry.id)}><TimelineEntryVisual entry={entry} width={360} height={150} />{!completed ? <button className="timeline-placed-card__remove" type="button" aria-label={`Retirer la carte « ${entry.title} »`} title="Retirer cette carte" onClick={() => setAssignments((current) => Object.fromEntries(Object.entries(current).filter(([slotDate]) => slotDate !== date)))}>×</button> : null}<div className="timeline-placed-card__content"><h3>{entry.title}</h3></div></article> : <button type="button" className="timeline-empty-slot" disabled={!selectedEntryId || completed} onClick={() => assignSelectedTo(date)}>{selectedEntryId ? `Placer ici sous ${date}` : "Choisis d’abord une carte"}</button>}
      </div>;
    })}</div>
    <section className="timeline-card-pool" aria-labelledby="timeline-cards-title"><header><div><h2 id="timeline-cards-title">Cartes à placer</h2><p>{interaction.entries.length - assignedEntryIds.size} restante{interaction.entries.length - assignedEntryIds.size > 1 ? "s" : ""}</p></div><span>Sélectionne ou fais glisser une carte</span></header><div>{shuffledEntries.filter(({ id }) => !assignedEntryIds.has(id)).map((entry) => <button key={entry.id} type="button" draggable={!completed} aria-pressed={selectedEntryId === entry.id} onDragStart={(event) => beginDrag(event, entry.id)} onClick={() => setSelectedEntryId(entry.id)}><TimelineEntryVisual entry={entry} width={320} height={190} /><span><strong>{entry.title}</strong></span></button>)}</div></section>
    <footer className="timeline-question__footer"><p role="status" aria-live="polite"><strong>Socrato</strong>{feedback}</p><div className="timeline-question__actions">{classroomMode && !completed ? <button type="button" className="timeline-reveal-answer" onClick={revealTimelineAnswer}>Afficher la réponse</button> : null}<button type="button" disabled={placedCount !== interaction.dates.length || completed} onClick={verifyTimeline}>{completed ? "Réponse vérifiée" : attempts === 0 ? "Vérifier mes réponses" : "Vérifier ma deuxième tentative"}</button></div></footer>
  </section>;
}

type OrderedDocument = LearningSessionDocument & { displayOrder: number };

function DocumentsPane({ documents, initialDocumentId, stacked = false }: { documents: OrderedDocument[]; initialDocumentId: string | null; stacked?: boolean }) {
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
  const thumbnailRefs = useRef(new Map<string, HTMLButtonElement>());
  const stackedListRef = useRef<HTMLDivElement>(null);
  const selected = documents.find(({ id }) => id === selectedId) ?? documents[0];

  useEffect(() => {
    const list = stackedListRef.current;
    if (!stacked || !list) return;
    let animationFrame = 0;
    const fitDocuments = () => {
      window.cancelAnimationFrame(animationFrame);
      animationFrame = window.requestAnimationFrame(() => {
        const quotes = Array.from(list.querySelectorAll<HTMLQuoteElement>(".document-content-compact blockquote"));
        if (quotes.length) {
          const availableHeights = quotes.map((quote) => quote.clientHeight);
          quotes.forEach((quote) => {
            quote.style.flex = "none";
            quote.style.height = "auto";
          });
          let minimum = 10;
          let maximum = 40;
          for (let iteration = 0; iteration < 9; iteration += 1) {
            const candidate = (minimum + maximum) / 2;
            quotes.forEach((quote) => { quote.style.fontSize = `${candidate}px`; });
            const allFit = quotes.every((quote, index) => quote.scrollHeight <= availableHeights[index] + 1);
            if (allFit) minimum = candidate;
            else maximum = candidate;
          }
          const sharedFontSize = `${Math.floor(minimum * 2) / 2}px`;
          quotes.forEach((quote) => {
            quote.style.fontSize = sharedFontSize;
            quote.style.flex = "1 1 auto";
            quote.style.height = "";
          });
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
      });
    };
    fitDocuments();
    const observer = new ResizeObserver(fitDocuments);
    observer.observe(list);
    return () => {
      observer.disconnect();
      window.cancelAnimationFrame(animationFrame);
    };
  }, [documents, stacked]);

  useEffect(() => {
    if (!expanded) return;
    closeButtonRef.current?.focus();
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        const scrollPosition = window.scrollY;
        setExpanded(false);
        requestAnimationFrame(() => {
          window.scrollTo({ top: scrollPosition, behavior: "auto" });
          thumbnailRefs.current.get(selected?.id ?? "")?.focus();
        });
      }
    }
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [expanded, selected?.id]);

  function closeExpandedDocument() {
    const scrollPosition = window.scrollY;
    setExpanded(false);
    requestAnimationFrame(() => {
      window.scrollTo({ top: scrollPosition, behavior: "auto" });
      thumbnailRefs.current.get(selected?.id ?? "")?.focus();
    });
  }

  function selectDocument(documentId: string) {
    const scrollPosition = window.scrollY;
    setSelectedId(documentId);
    setConsultedIds((current) => new Set(current).add(documentId));
    requestAnimationFrame(() => window.scrollTo({ top: scrollPosition, behavior: "auto" }));
  }

  function expandStackedDocument(documentId: string) {
    setSelectedId(documentId);
    setConsultedIds((current) => new Set(current).add(documentId));
    setImageZoom(1);
    setExpanded(true);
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
          <div className={`document-system-card${stacked ? " document-system-card--stacked" : ""}`}>
            {stacked ? <div ref={stackedListRef} className="stacked-document-list" style={{ gridTemplateRows: `repeat(${documents.length}, minmax(0, 1fr))` }}>{documents.map((document) => <article className="stacked-document" key={document.id} onClick={(event) => {
              if ((event.target as HTMLElement).closest("button, details, a")) return;
              expandStackedDocument(document.id);
            }}>
              <DocumentContent document={document} compact onExpand={() => expandStackedDocument(document.id)} />
            </article>)}</div> : <>
            <article className="document-preview">
              <DocumentContent document={selected} onExpand={() => expandStackedDocument(selected.id)} />
            </article>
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
                <DocumentContent document={selected} expanded imageZoom={imageZoom} onImageZoomChange={setImageZoom} />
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
    return <div className="document-thumbnail-table" aria-hidden="true"><table><tbody>{document.content.rows.slice(0, 3).map((row) => <tr key={row.label}><th>{row.label}</th><td>{row.value}</td></tr>)}</tbody></table></div>;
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

function DocumentContent({ document, expanded = false, compact = false, hideHeadingLabel = false, onExpand, imageZoom = 1, onImageZoomChange }: { document: OrderedDocument; expanded?: boolean; compact?: boolean; hideHeadingLabel?: boolean; onExpand?: () => void; imageZoom?: number; onImageZoomChange?: (zoom: number) => void }) {
  const identification = document.content.kind === "population_table" || document.content.kind === "comparison_table" || document.content.kind === "historical_comparison_chart"
    ? [document.sourceLabel, document.dateLabel].filter(Boolean).join(" · ")
    : [document.authorLabel ?? document.institutionLabel ?? document.sourceLabel, document.dateLabel].filter(Boolean).join(" · ");
  const compactTextLength = compact && document.content.kind === "historical_excerpt" ? document.content.excerpt.length : 0;
  const compactDensity = !compact ? "" : compactTextLength <= 300 ? " document-content-compact--short" : compactTextLength <= 430 ? " document-content-compact--medium" : " document-content-compact--long";

  return (
    <div className={`document-content${expanded ? " document-content-expanded" : ""}${compact ? " document-content-compact" : ""}${compactDensity}`}>
      <div className={`document-content-group document-content-group-${document.content.kind === "historical_image" ? "visual" : "textual"}`}>
        <h3 id={expanded ? "expanded-document-title" : undefined}>
          {hideHeadingLabel ? <strong>Document {document.displayOrder}</strong> : <>
            <strong>Document {document.displayOrder}</strong>
            <span aria-hidden="true"> · </span>
            <small>{getVisibleDocumentHeading(document)}</small>
          </>}
        </h3>
        {document.content.kind === "population_table" ? (
          <div className="population-table-wrap">
            <table>
              <caption>Population et représentation des deux Canadas</caption>
              <thead><tr><th scope="col">Section</th><th scope="col">Population</th><th scope="col">Représentation</th></tr></thead>
              <tbody>{document.content.rows.map((row) => <tr key={row.region}><th scope="row">{row.region}</th><td>{row.population}</td><td>{row.representatives}</td></tr>)}</tbody>
            </table>
          </div>
        ) : document.content.kind === "comparison_table" ? (
          <div className="population-table-wrap">
            <table>
              <caption className={document.content.caption.startsWith("Université ") ? "university-table-title" : undefined}>{document.content.caption}</caption>
              <thead><tr>{document.content.headers.map((header) => <th scope="col" key={header}>{header}</th>)}</tr></thead>
              <tbody>{document.content.rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.value}</td></tr>)}</tbody>
            </table>
          </div>
        ) : document.content.kind === "historical_comparison_chart" ? (
          <HistoricalComparisonChart chart={document.content.chart} />
        ) : document.content.kind === "historical_timeline" ? (
          <div className="historical-timeline-document">
            {document.content.entries.map((entry) => <article key={entry.date}>
              <strong>{entry.date}</strong>
              <Image src={entry.imageUrl} alt={entry.imageAlt} width={420} height={250} unoptimized />
              <small>{entry.phase}</small>
              <h4>{entry.title}</h4>
              <p>{entry.description}</p>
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
        ) : document.content.kind === "historical_image" ? (<>
          {expanded && onImageZoomChange ? <div className="document-image-zoom-controls" role="group" aria-label="Agrandissement de la carte">
            <button type="button" aria-label="Réduire la carte de 5 %" disabled={imageZoom <= 1} onClick={() => onImageZoomChange(Math.max(1, Number((imageZoom - .05).toFixed(2))))}>−</button>
            <button type="button" className="document-image-zoom-reset" aria-label="Afficher l’image complète" onClick={() => onImageZoomChange(1)}>{Math.round(imageZoom * 100)} %</button>
            <button type="button" aria-label="Agrandir la carte de 5 %" disabled={imageZoom >= 3} onClick={() => onImageZoomChange(Math.min(3, Number((imageZoom + .05).toFixed(2))))}>+</button>
          </div> : null}
          <div className={`document-visual-viewport${expanded ? " document-visual-viewport--expanded" : ""}`}>
            <figure className={`historical-document-figure${imageZoom > 1 ? " is-zoomed" : ""}`} data-document-id={document.id} style={imageZoom > 1 ? { width: `${imageZoom * 100}%` } : undefined}>
              <Image className="historical-document-image" src={document.content.localSrc} alt={document.content.alt} width={1600} height={1100} unoptimized />
              {document.id !== "IND-I-005" && document.id !== "IND-I-006" ? <figcaption className={document.content.visibleCaption ? "historical-document-caption historical-document-caption--expanded" : "historical-document-caption"}>
                {document.content.visibleCaption ? <>{document.id !== "RFP-I-003" && document.id !== "MIG-I-002" ? <strong>{document.id === "RFP-I-001" ? "Description factuelle" : "Description traduite"}</strong> : null}<span>{document.content.visibleCaption}</span>{document.content.visibleCaptionNote ? <small>{document.content.visibleCaptionNote}</small> : null}</> : document.title}
              </figcaption> : null}
            </figure>
          </div>
        </>) : <blockquote>{document.content.adapted ? document.content.excerpt : <>« {document.content.excerpt} »</>}</blockquote>}
        {document.content.kind === "historical_excerpt"
          ? <cite className="document-identification">{identification}</cite>
          : <p className="document-identification">{identification}</p>}
      </div>
      <div className="document-flex-space" aria-hidden="true" />
      <div className="document-actions">
        {onExpand ? (
          <button type="button" className="expand-document" onClick={onExpand} aria-haspopup="dialog">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5" /></svg>
            Agrandir
          </button>
        ) : null}
        <details className="document-details">
          <summary>Détails</summary>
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
        </details>
      </div>
    </div>
  );
}
