import assert from "node:assert/strict";
import test from "node:test";
import { largestReadingSize } from "../lib/student-learning-session/document-reading.ts";

test("garde la plus grande taille commune qui laisse voir toutes les cartes", () => {
  const height = (px: number) => [5, 7, 4, 5].reduce((sum, lines) => sum + lines * px * 1.2 + 33, 0);
  const available = 480;
  const result = largestReadingSize(px => height(px) <= available);
  assert.ok(height(result) <= available);
  assert.ok(height(result + 0.5) > available);
});

test("respecte la taille maximale et les seuils au demi-pixel près", () => {
  assert.equal(largestReadingSize(() => true), 20);
  assert.equal(largestReadingSize(px => px <= 15.5), 15.5);
  assert.equal(largestReadingSize(px => px < 12.5), 12);
  assert.equal(largestReadingSize(() => false), 10);
});
