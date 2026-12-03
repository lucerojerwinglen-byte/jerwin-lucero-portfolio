import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { createSkyPainter, SKY_FRAME_MS } from "./sky-painter";

// Speed ticket: the Mayon sky used ~30% of the main thread at idle (measured in Edge). Its drawing
// now lives in a worker; these checks pin that the loop is cheap to stop and that the page's own
// thread no longer runs the renderer.

function fake() {
  let puts = 0;
  let tick: (() => void) | null = null;
  let clock = 0;
  const ctx = {
    createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }),
    putImageData: () => void puts++,
  };
  const timers = {
    now: () => clock,
    set: (fn: () => void) => ((tick = fn), 1),
    clear: () => void (tick = null),
  };
  const advance = () => {
    clock += SKY_FRAME_MS + 1;
    tick?.();
  };
  return { ctx, timers, advance, puts: () => puts, running: () => tick !== null };
}

test("sky painter: one still frame when motion is off, a frame per tick when on, nothing after stop", () => {
  const f = fake();
  const p = createSkyPainter(f.ctx as never, f.timers);
  p.resize(40, 30);
  const afterResize = f.puts();
  p.setMotion(false);
  assert.equal(f.puts(), afterResize + 1, "a still sky is painted once, not on a loop");
  assert.equal(f.running(), false, "and no timer keeps running");
  p.setMotion(true);
  assert.equal(f.running(), true);
  const before = f.puts();
  f.advance();
  f.advance();
  assert.equal(f.puts(), before + 2);
  p.setMotion(false);
  assert.equal(f.running(), false, "stopping cancels the loop");
  p.dispose();
});

test("sky painter: switching theme repaints with the new palette", () => {
  const f = fake();
  const p = createSkyPainter(f.ctx as never, f.timers);
  p.resize(40, 30);
  p.setMotion(false);
  const before = f.puts();
  p.setNight(true);
  assert.equal(f.puts(), before + 1);
});

test("the sky is drawn off the main thread: a worker owns the canvas, the component does not render", () => {
  assert.ok(existsSync("src/lib/shell/mayon.worker.ts"), "worker file exists");
  const worker = readFileSync("src/lib/shell/mayon.worker.ts", "utf8");
  assert.match(worker, /createSkyPainter/);
  const comp = readFileSync("src/components/shell/MayonSky.tsx", "utf8");
  assert.match(comp, /transferControlToOffscreen/);
  assert.match(comp, /new Worker\(/);
  assert.doesNotMatch(comp, /renderMayon/, "the component must not call the renderer directly");
});
