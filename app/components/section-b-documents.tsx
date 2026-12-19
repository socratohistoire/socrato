"use client";

import { readingResult } from "@/lib/section-b-reading";
import { DocumentDossier } from "./document-dossier";
import { sectionBReadingOrder, sectionBReference } from "@/lib/section-b-documents";
import type { SectionBTemplate } from "@/lib/section-b-validation";
import { QuestionTextHighlighter } from "./question-text-highlighter";
import styles from "./document-dossier.module.css";

type DocumentB = {
  number: number;
  title: string;
  date: string;
  author?: string;
  credit?: string;
  attribution?: string;
  excerpt?: string;
  note?: string | null;
  urls?: readonly string[];
  links?: readonly { url: string }[];
  image?: { src?: string; url?: string; alt: string; width?: number; height?: number; caption?: string; viewBox?: string };
  table?: { headers: readonly string[]; rows: readonly (readonly (string | number)[])[] };
};
type Choice = "" | "direct" | "exclude";
type Props = {
  documents: readonly DocumentB[];
  template: SectionBTemplate;
  scope: string;
  teacherMode?: boolean;
  complete: boolean;
  ready: boolean;
  choices: Record<number, Choice>;
  onChoice: (number: number, value: Choice) => void;
};

export function SectionBDocuments({ documents, template, scope, teacherMode, complete, ready, choices, onChoice }: Props) {
  const ordered = sectionBReadingOrder(template, documents);
  const result = complete ? readingResult(template, ordered, choices) : null;
  const items = ordered.map((doc, index) => {
    const position = index + 1;
    const urls = doc.urls ?? doc.links?.map(link => link.url) ?? [];
    const highlight = (text: string, part: string) => <QuestionTextHighlighter text={text}
      storageKey={`${scope}:highlights:document:${doc.number}:${part}`} />;
    const image = doc.image;
    const src = image?.src ?? image?.url;
    const showTitle = !doc.author && (template !== "industrialisation" || [2, 6, 9].includes(doc.number));
    const text = <>
      {!doc.author && doc.date && <small>{doc.date}</small>}
      {showTitle && doc.title && <h3>{doc.title}</h3>}
      {doc.excerpt && <blockquote>{highlight(doc.excerpt, "excerpt")}</blockquote>}
      {doc.attribution && (teacherMode || template !== "migrations") && <p>{doc.attribution}</p>}
      {doc.table && <div className={styles.table}>
        <table aria-label={doc.title}>
          <thead><tr>{doc.table.headers.map(header => <th scope="col" key={header}>
            {highlight(header, `header:${header}`)}</th>)}</tr></thead>
          <tbody>{doc.table.rows.map((row, i) => <tr key={i}>{row.map((cell, j) =>
            <td key={j}>{highlight(String(cell), `cell:${i}:${j}`)}</td>)}</tr>)}</tbody>
        </table>
      </div>}
    </>;
    const credit = doc.credit ?? doc.author;
    const notes = <>
      {image?.caption && <p>{highlight(image.caption, "caption")}</p>}
      {doc.note && <p>{highlight(doc.note, "note")}</p>}
      {credit && <p className={styles.credit}>Source · <strong>{credit}</strong></p>}
    </>;
    return {
      id: doc.number, text, notes,
      image: image && src ? { ...image, src } : undefined,
      details: <>
        <p>{[doc.author, doc.date].filter(Boolean).join(" · ")}</p>
        <p>{sectionBReference(template, doc.number)}</p>
        {[...new Set(urls)].map((url, i) => <a key={url} href={url} target="_blank" rel="noreferrer">
          Consulter la source{urls.length > 1 ? ` ${i + 1}` : ""} ↗</a>)}
      </>,
      controls: <fieldset disabled={!ready} aria-label={`Sélection du document ${position}`}>
        {(["direct", "exclude"] as const).map(choice => <label key={choice}>
          <input type="radio" name={`${scope}-doc-${doc.number}`} value={choice}
            checked={choices[doc.number] === choice} onChange={() => onChoice(doc.number, choice)} />
          {choice === "direct" ? "Utile" : "À écarter"}
        </label>)}
        {choices[doc.number] && <button type="button" className={styles.clear}
          onClick={() => onChoice(doc.number, "")}>Effacer le classement</button>}
      </fieldset>,
    };
  });
  return <>
    <p className="partieb-document-note">Consulte les {documents.length} documents et sélectionne ceux qui éclairent les éléments demandés. Tous ne sont pas nécessaires et un document peut parfois servir à plusieurs cases.</p>
    {result && <section id="b-classement" className={styles.reading} aria-label="Mon classement des documents">
      <strong>Mon classement des documents · hors note</strong>
      <p aria-live="polite">{result.correct + result.errors.length
        ? `${result.correct} bon${result.correct > 1 ? "s" : ""} choix sur ${documents.length - result.skipped}.`
        : "Tu peux maintenant t’exercer à classer les documents."} {result.skipped > 0 && `${result.skipped} sans réponse.`}</p>
      {result.errors.length > 0 && <ul>{result.errors.map(item => <li key={item.number}>
        <strong>Document {item.number} · {item.label}</strong> — {item.reason}
      </li>)}</ul>}
    </section>}
    <DocumentDossier section="B" items={items} />
  </>;
}
