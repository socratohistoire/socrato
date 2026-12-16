import assert from "node:assert/strict";
import test from "node:test";
import { anchoredDocumentScroll, bindDocumentTrackpadZoom, zoomFromTrackpadWheel } from "../lib/student-learning-session/document-image-zoom.ts";

function event(type: string, properties: Record<string, unknown> = {}) {
  return Object.assign(new Event(type, { cancelable: true, bubbles: true }), properties);
}
function surface(initialZoom = 1) {
  const target = new EventTarget();
  const changes: number[] = [];
  let zoom = initialZoom;
  const dispose = bindDocumentTrackpadZoom(target, {getZoom: () => zoom, getPageHeight: () => 500, onZoom: value => {zoom = value; changes.push(value);}});
  return {target, changes, dispose, get zoom() {return zoom;}};
}

test("un pincement Chromium zoome et dézoome progressivement sans laisser zoomer la page", () => {
  const s = surface(1.5);
  const first = event("wheel", {ctrlKey: true, deltaY: -10, deltaMode: 0});
  s.target.dispatchEvent(first);
  assert.equal(first.defaultPrevented, true);
  assert.ok(s.zoom > 1.5 && s.zoom < 1.7);
  s.target.dispatchEvent(event("wheel", {ctrlKey: true, deltaY: 10, deltaMode: 0}));
  assert.ok(Math.abs(s.zoom - 1.5) < .00001);
  s.dispose();
});

test("un défilement ordinaire à deux doigts reste intact, et les écouteurs disparaissent à la fermeture", () => {
  const s = surface();
  const scroll = event("wheel", {ctrlKey: false, deltaY: 20, deltaX: 30, deltaMode: 0});
  s.target.dispatchEvent(scroll);
  assert.equal(scroll.defaultPrevented, false);
  assert.deepEqual(s.changes, []);
  s.dispose();
  const pinch = event("wheel", {ctrlKey: true, deltaY: -20, deltaMode: 0});
  s.target.dispatchEvent(pinch);
  assert.equal(pinch.defaultPrevented, false);
  assert.deepEqual(s.changes, []);
});

test("Safari mesure le pincement depuis son début et n’applique pas deux fois les événements wheel", () => {
  const s = surface(1.5);
  s.target.dispatchEvent(event("gesturestart", {scale: 1}));
  s.target.dispatchEvent(event("gesturechange", {scale: 1.2}));
  assert.ok(Math.abs(s.zoom - 1.8) < .00001);
  s.target.dispatchEvent(event("wheel", {ctrlKey: true, deltaY: -20, deltaMode: 0}));
  assert.equal(s.changes.length, 1);
  s.target.dispatchEvent(event("gesturechange", {scale: 1.4}));
  assert.ok(Math.abs(s.zoom - 2.1) < .00001);
  s.target.dispatchEvent(event("gestureend"));
  s.target.dispatchEvent(event("wheel", {ctrlKey: true, deltaY: 10, deltaMode: 0}));
  assert.ok(s.zoom < 2.1);
  s.dispose();
});

test("le zoom reste entre 100 et 300 %, et tient compte des unités de défilement", () => {
  assert.equal(zoomFromTrackpadWheel(3, -500), 3);
  assert.equal(zoomFromTrackpadWheel(1, 500), 1);
  assert.equal(zoomFromTrackpadWheel(1.5, Number.NaN), 1.5);
  assert.equal(zoomFromTrackpadWheel(1, -1, 1), zoomFromTrackpadWheel(1, -16));
  assert.equal(zoomFromTrackpadWheel(1, -.01, 2, 500), zoomFromTrackpadWheel(1, -5));
});

test("le point visé reste à la même place quand les dimensions du document changent", () => {
  const next = anchoredDocumentScroll(100, 200, 800, 1200);
  assert.equal(next, 250);
  assert.equal((next + 200) / 1200, (100 + 200) / 800);
  assert.equal(anchoredDocumentScroll(250, 200, 1200, 800), 100);
  assert.equal(anchoredDocumentScroll(0, 50, 0, 1000), 0);
});
