import type { ResponseRevision } from "./response-revision";
import type { HistoricalPeriod } from "../student-dashboard/types.ts";
import type { StudentProgressContract } from "../student-progress/types.ts";
import type { HistoricalComparisonChart } from "../pedagogical-reference/historical-comparison-charts.ts";

export type LearningSessionDocumentContent =
  | {
      kind: "population_table";
      rows: Array<{ region: string; population: string; representatives: string }>;
    }
  | {
      kind: "comparison_table";
      caption: string;
      headers: [string, string];
      rows: Array<{ label: string; value: string }>;
    }
  | {
      kind: "comparison_table";
      caption: string;
      headers: [string, string, string];
      rows: Array<{ label: string; value: string; secondValue: string }>;
    }
  | {
      kind: "comparison_table";
      caption: string;
      headers: [string, string, string, string];
      rows: Array<{ label: string; value: string; secondValue: string; thirdValue: string }>;
    }
  | { kind: "historical_comparison_chart"; chart: HistoricalComparisonChart }
  | {
      kind: "historical_timeline";
      entries: Array<{ date: string; phase: string; title: string; description: string; imageUrl: string; imageAlt: string; credit: string }>;
    }
  | { kind: "political_structure_diagram"; period?: "acte-union" | "gouvernement-responsable" }
  | { kind: "historical_excerpt"; excerpt: string; adapted?: boolean; contextNote?: string; vocabularyNote?: string }
  | { kind: "historical_image"; localSrc: string; alt: string; description: string; visibleCaption?: string; visibleCaptionNote?: string };

export type LearningSessionDocument = {
  id: string;
  title: string;
  typeLabel: string;
  dateLabel?: string;
  authorLabel?: string;
  institutionLabel?: string;
  originalDocumentLabel?: string;
  visibleTableNote?: string;
  publicationLabel?: string;
  sourceLabel: string;
  sourceUrls: string[];
  rightsLabel: string;
  editorialNote?: string;
  content: LearningSessionDocumentContent;
  historicalKnowledgeIds: string[];
  intellectualOperationIds: string[];
};

export type LearningSessionQuestionDocument = {
  documentId: string;
  displayOrder: number;
};

export type LearningSessionMessage = {
  arpAnnotation?: import("./arp-review.ts").ARPReview;
  arpReview?: import("./arp-review.ts").ARPReview;
  revision?: ResponseRevision;
  id: string;
  author: "socrato" | "student" | "system";
  content: string;
};

export type LearningSessionQuestion = {
  individualContext?: { notionId: string; title: string; periodLabel: string };
  id: string;
  type: "question_with_documents" | "question_without_documents" | "multiple_choice" | "interactive_timeline" | "interactive_association" | "interactive_causal_chain";
  format?: "multiple-choice" | "short-answer" | "document-interpretation" | "interactive-timeline" | "interactive-association" | "development-150";
  number: number;
  prompt: string;
  instruction: string;
  vocabularyNote?: { term: string; definition: string };
  developmentContext?: string;
  primaryOperationId: string;
  featuredDocumentId?: string;
  intellectualOperations: Array<{ id: string; label: string }>;
  historicalKnowledgeIds: string[];
  documentRelations: LearningSessionQuestionDocument[];
  requiredDocumentIds?: string[];
  localHint: string;
  initialMessages: LearningSessionMessage[];
  /** null réserve une conversation sans limite aux parcours de guidage explicites. */
  maxAttempts?: number | null;
  answerOptions?: readonly { label: "A" | "B" | "C" | "D"; text: string; correct: boolean; imageUrl?: string; imageAlt?: string; imageCredit?: string }[];
  answerExplanation?: string;
  evaluationGuide?: {
    expectedAnswer: string;
    commonErrors: readonly string[];
  };
  timelineInteraction?: {
    documentId: string;
    dates: readonly string[];
    entries: readonly {
      id: string;
      date: string;
      title: string;
      description: string;
      imageUrl?: string;
      imageUrls?: readonly string[];
      imageAlt?: string;
      credit?: string;
    }[];
  };
  associationInteraction?: {
    chronologicalAnchor?: { year: string; label: string };
    correction?: string;
    documentId?: string;
    map?: { imageUrl: string; imageAlt: string; dropLabel?: string };
    items: readonly { id: string; label: string; imageUrl?: string; imageAlt?: string; documentId?: string }[];
    targets: readonly { id: string; label?: string; description: string; imageUrl?: string; imageAlt?: string; correctItemId: string; zone?: { x: number; y: number; width: number; height: number } }[];
    causeDocuments?: readonly { documentId: string; number: number }[];
    causeTargets?: readonly { id: string; label: string; correctDocumentId: string; zone: { x: number; y: number; width: number; height: number } }[];
    categories?: readonly { id: string; label: string; articleLabel: string; description: string; correctItemIds: readonly string[] }[];
    tension?: { title: string; prompt: string; explanation: string };
  };
  causalChainInteraction?: {
    steps: readonly { id: string; date: string; prompt: string; placeholder: string; acceptedAnswers: readonly string[]; expectedAnswer: string }[];
  };
};

export type StudentLearningSessionData = {
  id: string;
  activityId: string;
  activityTitle: string;
  sectionCMethod?: import("./section-c-writing-plan.ts").SectionCMethod;
  sectionBScope?: string;
  draftPupil?: string;
  consolidationStrategyLabel?: string;
  consolidationStrategyAdvice?: string;
  consolidationContext?: {
    parentActivityId: string;
    strategyKey: string;
    strategyLabel: string;
    targetOperationId?: string;
    source?: "socrato_proposed" | "teacher_assigned";
  };
  origin: "teacher_assigned" | "student_selected";
  notionId: string;
  notionTitle: string;
  historicalPeriod: HistoricalPeriod;
  currentQuestionIndex: number;
  progress?: StudentProgressContract;
  questions: LearningSessionQuestion[];
  documentCatalog: LearningSessionDocument[];
  dashboardHref: string;
  source: "local_demo" | "server";
  localDemoNotice: string;
};
