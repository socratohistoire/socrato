import { getSecondaryFourKnowledgeHeading } from "../secondary-four.ts";
import type { HistoricalRecord, IntellectualOperationId, ReferenceSource } from "../types.ts";
import { sources as s } from "./canada-1896-sources.ts";

interface Chapter {
  key: string;
  label: string;
  title: string;
  objective: string;
  operation: IntellectualOperationId;
  sources: ReferenceSource[];
  summary: string;
  example: string;
  nuance: string;
  marker?: [number, string];
  confusion?: string;
  related?: string;
  actor?: Pick<HistoricalRecord["actors"][number], "actorType" | "name" | "text">;
  vocabulary?: { term: string; text: string };
  territory?: string;
}

export function monograph(id: string, scope: string, boundary: string, chapters: Chapter[]): HistoricalRecord {
  const heading = getSecondaryFourKnowledgeHeading(id);
  if (heading?.periodId !== "1896-1945") throw new Error("Notion hors période " + id);
  const prefix = "mono:" + id;
  const sections = chapters.map(ch => {
    const sectionId = prefix + ":" + ch.key;
    const sourceIds = ch.sources.map(src => src.id);
    return {
      id: sectionId, title: ch.title, purpose: ch.objective,
      paragraphs: [
        { id: sectionId + ":repere", text: ch.summary, claimKind: "fact" as const, sourceIds },
        { id: sectionId + ":exemple", text: ch.example, claimKind: "fact" as const, sourceIds },
        { id: sectionId + ":nuance", text: ch.nuance, claimKind: "nuance" as const, sourceIds },
      ],
    };
  });
  const markers = chapters.flatMap(({marker}, i) => marker ? [{
    id: sections[i].id + ":date", dateLabel: String(marker[0]), sortYear: marker[0],
    text: marker[1], sourceIds: sections[i].paragraphs[0].sourceIds,
  }] : []);
  const title = heading.officialLabel + " (1896-1945)";
  return {
    schemaVersion: 1, id: "historical-record:" + id, knowledgeHeadingId: id,
    status: "ready-for-review", title: "Dossier historique — " + title, scope,
    manual: { title, purpose: scope, scopeBoundary: boundary, audience: "internal-pedagogical-reference",
      editorialMethod: "Synthèse originale pour la quatrième secondaire. Chaque chapitre relie une précision du programme à un exemple et à une nuance historique.", sections },
    knowledgePrecisions: chapters.map((ch, i) => ({
      id: sections[i].id + ":precision", officialOrder: i + 1, officialLabel: ch.label,
      text: ch.summary, coverageStatus: "complete",
      sourceIds: [...new Set([s.programme.id, ...sections[i].paragraphs[0].sourceIds])],
      linkedStatementIds: sections[i].paragraphs.map(p => p.id),
    })),
    expectedLearning: chapters.map((ch, i) => ({
      id: sections[i].id + ":objectif", text: ch.objective, origin: "socrato-editorial-derivation",
      programBasis: "1896-1945 · " + heading.officialLabel + " · " + ch.label,
      knowledgeFocus: [ch.label], operationIds: [ch.operation], sourceIds: [s.programme.id],
    })),
    narrative: sections.map(({id, paragraphs}) => ({ ...paragraphs[0], id: id + ":synthese" })),
    chronologicalMarkers: markers.sort((a, b) => a.sortYear - b.sortYear),
    misconceptions: chapters.flatMap((ch, i) => ch.confusion ? [{
      id: sections[i].id + ":confusion", misconception: ch.confusion, text: ch.nuance,
      sourceIds: sections[i].paragraphs[2].sourceIds,
    }] : []),
    relationships: chapters.flatMap((ch, i) => ch.related ? [{
      id: sections[i].id + ":lien", relationshipType: "connection" as const,
      relatedKnowledgeHeadingIds: [ch.related], text: ch.example, sourceIds: sections[i].paragraphs[1].sourceIds,
    }] : []),
    actors: chapters.flatMap((ch, i) => ch.actor ? [{
      ...ch.actor, id: sections[i].id + ":acteur", sourceIds: sections[i].paragraphs[0].sourceIds,
    }] : []),
    territories: chapters.flatMap((ch, i) => ch.territory ? [{
      text: ch.territory, id: sections[i].id + ":territoire", sourceIds: sections[i].paragraphs[0].sourceIds,
    }] : []),
    vocabulary: chapters.flatMap((ch, i) => ch.vocabulary ? [{
      ...ch.vocabulary, id: sections[i].id + ":terme", sourceIds: sections[i].paragraphs[0].sourceIds,
    }] : []),
    sourceCatalog: [...new Set([s.programme, ...chapters.flatMap(ch => ch.sources)])],
    editorialNotes: "À valider. Les exemples servent à interpréter les réponses équivalentes. Seule la consigne détermine les éléments exigés.",
    version: null, approvedAt: null,
  };
}
