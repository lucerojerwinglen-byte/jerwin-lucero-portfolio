import { test } from "node:test";
import assert from "node:assert/strict";
import { dotLevels } from "./dots";
import { fanOffset } from "./fan";
import { sectionLabel } from "@/content/home/home";

// ── GitHub dots: contribution counts → dot levels 0–4, relative to the busiest day ──

test("dot levels: zero stays empty, the busiest day is level 4", () => {
  assert.deepEqual(dotLevels([0, 1, 5, 10, 20]), [0, 1, 1, 2, 4]);
});

test("dot levels: any contribution shows at least level 1", () => {
  assert.deepEqual(dotLevels([0, 1, 100]), [0, 1, 4]);
});

test("dot levels: an empty year is all zeros, not NaN", () => {
  assert.deepEqual(dotLevels([0, 0, 0]), [0, 0, 0]);
});

test("fan: front card is 0, its neighbours -1 and 1, the rest hidden — for any number of cards", () => {
  assert.deepEqual([0, 1, 2].map((i) => fanOffset(i, 0, 3)), [0, 1, -1]);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => fanOffset(i, 2, 5)), [null, -1, 0, 1, null]);
  assert.deepEqual([0].map((i) => fanOffset(i, 0, 1)), [0]);
  assert.deepEqual([0, 1].map((i) => fanOffset(i, 1, 2)), [1, 0]);
});

test("section labels are capitalised once, in one place", () => {
  assert.equal(sectionLabel({ title: "certifications" }), "Certifications");
});
