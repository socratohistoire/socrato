"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { useHistoryProjection } from "./history-projection";
import { DocumentCard } from "./document-card";
import { DocumentPhoto, ZoomableDocumentImage } from "./zoomable-document-image";
import styles from "./document-dossier.module.css";

export type DossierItem = {
  id: string | number;
  label?: string;
  text?: ReactNode;
  image?: { src: string; alt: string; width?: number; height?: number; viewBox?: string };
  notes: ReactNode;
  details: ReactNode;
  controls?: ReactNode;
};

export function DocumentDossier({ items, section }: { items: DossierItem[]; section: "B" | "C" }) {
  const projection = useHistoryProjection();
  const [active, setActive] = useState<number | null>(null);
  return <div className={section === "C" ? styles.development : undefined}>
    <div className={`${styles.grid} ${section === "B" ? "partieb-documents" : ""}`}>
      {items.map(({ id, label, text, image, notes, controls }, index) => {
        const position = index + 1;
        const open = () => projection ? projection.open(items,index) : setActive(index);
        return <DocumentCard key={id} onOpen={open} data-dossier-document="" data-document-number={position}
          className={`${styles.card} ${section === "B" ? "partieb-document" : ""}`}>
          <header><span>Document {position}</span>{label && <small>{label}</small>}</header>
          {text}
          {image && <button type="button" className={styles.preview} onClick={open}
            aria-label={`Voir l’image du document ${position}`} aria-haspopup="dialog">
            <DocumentPhoto {...image} width={image.width ?? 900} height={image.height ?? 715} />
          </button>}
          {image && items.length === position && position % 2 === 1 ? <div className={styles.sideNotes}>{notes}</div> : notes}
          <footer className={styles.controls}>
            {controls}
            <button type="button" className={styles.action} onClick={open}
              aria-haspopup="dialog" aria-label={`Agrandir le document ${position}`}>
              <span aria-hidden="true">⤢</span> Agrandir
            </button>
          </footer>
        </DocumentCard>;
      })}
    </div>
    {active !== null && items[active] && <ExpandedDocument item={items[active]} position={active + 1} close={() => setActive(null)} />}
  </div>;
}

function ExpandedDocument({ item, position, close }: { item: DossierItem; position: number; close: () => void }) {
  const { image, text, notes } = item;
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [details, setDetails] = useState(false);
  useEffect(() => {
    const dialog = ref.current;
    const previous = document.body.style.overflow;
    dialog?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      dialog?.close();
      document.body.style.overflow = previous;
    };
  }, []);
  return <dialog ref={ref} data-dossier-document="" className={`${styles.dialog} ${image ? styles.visual : ""}`}
    aria-labelledby={id} onCancel={event => { event.preventDefault(); close(); }}
    onClick={event => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) close();
    }}>
    <header>
      <h2 id={id}>Document {position}</h2>
      <button type="button" className={styles.action} aria-expanded={details} aria-controls={id + "-details"}
        onClick={() => setDetails(value => !value)}>Détails</button>
      <button type="button" className={styles.close} onClick={close} aria-label="Fermer la vue agrandie">×</button>
    </header>
    <div id={id + "-details"} hidden={!details} className={styles.details}>
      {item.details}
    </div>
    <div className={styles.body}>
      {image ? <>
        <ZoomableDocumentImage {...image} />
        <div className={styles.caption}>{text}{notes}</div>
      </> : <>{text}{notes}</>}
    </div>
  </dialog>;
}
