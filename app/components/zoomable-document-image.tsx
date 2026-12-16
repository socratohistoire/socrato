"use client";

import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { anchoredDocumentScroll, bindDocumentTrackpadZoom, clampDocumentImageZoom } from "@/lib/student-learning-session/document-image-zoom";
import "./zoomable-document-image.css";

type PhotoProps = { src: string; alt: string; width: number; height: number; viewBox?: string };

// Cadre la photographie d’une page numérisée sans modifier le fichier d’archives.
export function DocumentPhoto({ src, alt, width, height, viewBox }: PhotoProps) {
  if (viewBox) {
    const [x, y, w, h] = viewBox.split(" ").map(Number);
    return <svg role="img" aria-label={alt} viewBox={`0 0 ${w} ${h}`}>
      <svg width={w} height={h} overflow="hidden">
        <image href={src} x={-x} y={-y} width={width} height={height} />
      </svg>
    </svg>;
  }
  return <Image src={src} alt={alt} width={width} height={height} sizes="95vw" draggable={false} unoptimized />;
}

export function ZoomableDocumentImage({ src, alt, width = 1600, height = 1100, viewBox }: { src: string; alt: string; width?: number; height?: number; viewBox?: string }) {
  return <DocumentImage key={src} src={src} alt={alt} width={width} height={height} viewBox={viewBox} />;
}

function DocumentImage({ src, alt, width, height, viewBox }: PhotoProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const liveZoom = useRef(1);
  const [zoom, setZoom] = useState(1);
  const anchorRef = useRef<{ x: number; y: number; left: number; top: number; width: number; height: number } | null>(null);
  const changeZoom = useCallback((value: number, point?: { clientX?: number; clientY?: number }) => {
    const next = clampDocumentImageZoom(value);
    if (next === liveZoom.current) return;
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    if (viewport && canvas) {
      const bounds = viewport.getBoundingClientRect();
      const previous = canvas.getBoundingClientRect();
      anchorRef.current = {
        x: Math.max(0, Math.min(viewport.clientWidth, point?.clientX === undefined ? viewport.clientWidth / 2 : point.clientX - bounds.left - viewport.clientLeft)),
        y: Math.max(0, Math.min(viewport.clientHeight, point?.clientY === undefined ? viewport.clientHeight / 2 : point.clientY - bounds.top - viewport.clientTop)),
        left: viewport.scrollLeft, top: viewport.scrollTop, width: previous.width, height: previous.height,
      };
    }
    liveZoom.current = next;
    setZoom(next);
  }, []);
  useLayoutEffect(() => {
    const viewport = viewportRef.current;
    const canvas = canvasRef.current;
    const anchor = anchorRef.current;
    if (!viewport || !canvas || !anchor) return;
    const next = canvas.getBoundingClientRect();
    viewport.scrollLeft = anchoredDocumentScroll(anchor.left, anchor.x, anchor.width, next.width);
    viewport.scrollTop = anchoredDocumentScroll(anchor.top, anchor.y, anchor.height, next.height);
    anchorRef.current = null;
  }, [zoom]);
  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;
    return bindDocumentTrackpadZoom(viewport, { getZoom: () => liveZoom.current, getPageHeight: () => viewport.clientHeight, onZoom: changeZoom });
  }, [changeZoom]);

  return <div className="document-image-viewer">
    <div className="document-image-viewer__controls" role="group" aria-label="Zoom du document">
      <button type="button" aria-label="Réduire l’image" disabled={zoom <= 1} onClick={() => changeZoom(zoom - .05)}>−</button>
      <button type="button" aria-label="Afficher l’image complète" onClick={() => changeZoom(1)}>{Math.round(zoom * 100)} %</button>
      <button type="button" aria-label="Agrandir l’image" disabled={zoom >= 3} onClick={() => changeZoom(zoom + .05)}>+</button>
    </div>
    <div ref={viewportRef} className="document-image-viewer__viewport" title="Pince avec deux doigts sur le trackpad pour zoomer ou dézoomer.">
      <div ref={canvasRef} className="document-image-viewer__canvas" style={{ width: `${zoom * 100}%`, height: `${zoom * 100}%` }}>
        <DocumentPhoto src={src} alt={alt} width={width} height={height} viewBox={viewBox} />
      </div>
    </div>
  </div>;
}
