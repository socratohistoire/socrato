export const MIN_DOCUMENT_IMAGE_ZOOM = 1;
export const MAX_DOCUMENT_IMAGE_ZOOM = 3;

export function clampDocumentImageZoom(zoom: number) {
  return Number.isFinite(zoom) ? Math.min(MAX_DOCUMENT_IMAGE_ZOOM, Math.max(MIN_DOCUMENT_IMAGE_ZOOM, zoom)) : MIN_DOCUMENT_IMAGE_ZOOM;
}

export function zoomFromTrackpadWheel(current: number, deltaY: number, deltaMode = 0, pageHeight = 800) {
  if (!Number.isFinite(deltaY)) return current;
  const pixels = deltaY * (deltaMode === 1 ? 16 : deltaMode === 2 ? pageHeight : 1);
  return clampDocumentImageZoom(current * Math.exp(-Math.max(-50, Math.min(50, pixels)) * .01));
}

export function anchoredDocumentScroll(scroll: number, pointerOffset: number, previousSize: number, nextSize: number) {
  return previousSize > 0 ? Math.max(0, (scroll + pointerOffset) * nextSize / previousSize - pointerOffset) : scroll;
}

type GesturePoint = { clientX?: number; clientY?: number };
type PinchEvent = Event & GesturePoint & { scale: number };

/** Chromium/Firefox emit Ctrl+wheel; Safari emits gesture events for trackpad pinches. */
export function bindDocumentTrackpadZoom(target: EventTarget, options: {
  getZoom: () => number;
  getPageHeight: () => number;
  onZoom: (zoom: number, point: GesturePoint) => void;
}) {
  let gestureStartZoom: number | null = null;
  const wheel: EventListener = (rawEvent) => {
    const event = rawEvent as WheelEvent;
    // Ordinary two-finger scrolling remains native, including its momentum.
    if (!event.ctrlKey || !event.cancelable) return;
    event.preventDefault();
    event.stopPropagation();
    // Some Safari versions emit both kinds of event for the same gesture.
    if (gestureStartZoom !== null) return;
    options.onZoom(zoomFromTrackpadWheel(options.getZoom(), event.deltaY, event.deltaMode, options.getPageHeight()), event);
  };
  const gestureStart: EventListener = (event) => {
    event.preventDefault();
    event.stopPropagation();
    gestureStartZoom = options.getZoom();
  };
  const gestureChange: EventListener = (rawEvent) => {
    const event = rawEvent as PinchEvent;
    event.preventDefault();
    event.stopPropagation();
    if (gestureStartZoom === null || !Number.isFinite(event.scale) || event.scale <= 0) return;
    options.onZoom(clampDocumentImageZoom(gestureStartZoom * event.scale), event);
  };
  const gestureEnd: EventListener = (event) => {
    event.preventDefault();
    event.stopPropagation();
    gestureStartZoom = null;
  };
  const listeners: [string, EventListener][] = [["wheel", wheel], ["gesturestart", gestureStart], ["gesturechange", gestureChange], ["gestureend", gestureEnd]];
  for (const [type, listener] of listeners) target.addEventListener(type, listener, { passive: false });
  return () => { for (const [type, listener] of listeners) target.removeEventListener(type, listener); };
}
