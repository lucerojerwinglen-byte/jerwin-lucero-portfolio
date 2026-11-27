import { test } from "node:test";
import assert from "node:assert/strict";
import { PRESETS, Spring, fanBase, hoverPose, kickAfterLanding } from "./deal";

// The dealt-icon motion copied from jedtan.dev (round 2, ADR 0012): spring physics, a fanned arc.

test("a spring settles on its target and reports idle", () => {
  const s = new Spring(0);
  s.to(100, PRESETS.bouncy);
  let steps = 0;
  while (!s.idle && steps < 2000) {
    s.step(1 / 240);
    steps++;
  }
  assert.ok(s.idle, "never settled");
  assert.ok(Math.abs(s.x - 100) < 0.05, `settled at ${s.x}`);
});

test("the bouncy spring overshoots before it settles (that is the 'deal' feel)", () => {
  const s = new Spring(0);
  s.to(100, PRESETS.bouncy);
  let max = 0;
  for (let i = 0; i < 480; i++) {
    s.step(1 / 240);
    max = Math.max(max, s.x);
  }
  assert.ok(max > 105, `peak only ${max.toFixed(1)}`);
});

test("set() jumps with no motion: the reduced-motion path", () => {
  const s = new Spring(3);
  s.set(42);
  assert.equal(s.x, 42);
  assert.ok(s.idle);
});

test("the fan is the reference's arc: 190px radius, at most 9° apart, symmetric around the middle", () => {
  const five = fanBase(5, 300, 100, 42);
  assert.equal(five.length, 5);
  assert.deepEqual(
    five.map((t) => t.r),
    [-18, -9, 0, 9, 18],
  );
  // The middle tile sits on the centre point; the outer ones rise symmetrically.
  assert.equal(five[2].x, 300 - 21);
  assert.equal(five[2].y, 100 - 21);
  assert.ok(Math.abs(five[0].y - five[4].y) < 1e-9);
  assert.ok(five[0].y > five[2].y, "edges sit lower: the arc curves like a hand of cards");
  // Many tiles squeeze to fit 36° in total.
  const nine = fanBase(9, 0, 0, 42);
  assert.equal(nine[8].r - nine[0].r, 36);
  // One tile: no angle.
  assert.deepEqual(fanBase(1, 10, 10, 40)[0], { x: -10, y: -10, r: 0 });
});

test("hovering a tile lifts and straightens it and nudges its neighbours apart", () => {
  const base = fanBase(3, 0, 0, 42);
  assert.deepEqual(hoverPose(base, 1, 1), { x: base[1].x, y: base[1].y - 8, r: 0, s: 1.1 });
  assert.deepEqual(hoverPose(base, 0, 1), { x: base[0].x - 10, y: base[0].y, r: base[0].r, s: 1 });
  assert.deepEqual(hoverPose(base, 2, 1), { x: base[2].x + 10, y: base[2].y, r: base[2].r, s: 1 });
  assert.deepEqual(hoverPose(base, 2, -1), { x: base[2].x, y: base[2].y, r: base[2].r, s: 1 });
});

test("a landing tile knocks the ones already down, harder the closer they are", () => {
  const near = kickAfterLanding(3, 2);
  const far = kickAfterLanding(3, 0);
  assert.deepEqual(near, { x: -70, r: -60, y: 24 });
  assert.ok(Math.abs(far.x) < Math.abs(near.x));
});
