import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Round 5 (ADR 0017): Jerwin's notes on round 4, 2026-12-01.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("'How I build with Claude Code' is gone from the site: section, content and styles", () => {
  assert.doesNotMatch(read("src/app/(shell)/page.tsx"), /<Workflow \/>/);
  const sections = read("src/components/shell/Sections.tsx");
  assert.doesNotMatch(sections, /export function Workflow|How I build with Claude Code/);
  assert.doesNotMatch(read("src/content/home/home.ts"), /export const workflow\b|workflowCredit/);
  assert.doesNotMatch(read("src/styles/shell.css"), /\.pipe\b|\.pipe-|\.flow-title|\.flow-credit/);
});

const css = () => read("src/styles/shell.css");

test("socials: spotlight on hover (others dim, the pointed one grows), a press-bounce on touch", () => {
  assert.match(css(), /\.socials:hover \.soc-link \{[^}]*opacity: 0\.35/);
  assert.match(css(), /\.socials \.soc-link:hover \{[^}]*opacity: 1/);
  assert.match(css(), /\.soc-link:hover \.soc \{[^}]*scale: 1\.15/);
  assert.match(css(), /\.soc-link:active \.soc \{[^}]*scale: 0\.88/);
});

test("services drift slowly on their own, stop for the visitor, and can be swiped; no arrows", () => {
  const rail = read("src/components/shell/ServicesRail.tsx");
  assert.doesNotMatch(rail, /aria-label="(Previous|Next) service"/, "the arrows are back");
  assert.match(rail, /requestAnimationFrame/);
  assert.match(rail, /pointerenter|onPointerEnter/, "it does not stop under the pointer");
  assert.match(rail, /reducedMotion\(\)/, "it drifts under Reduce motion");
  assert.match(rail, /IntersectionObserver/, "it drifts while off screen");
  assert.match(rail, /aria-hidden[\s\S]*inert/, "the looping copy is read out twice");
  assert.match(css(), /\.rail \{[^}]*overflow-x: auto/, "it cannot be swiped");
});

test("the pixel graphics move on hover, and stay still under Reduce motion", () => {
  const art = read("src/components/shell/PixelArt.tsx");
  assert.match(art, /\(c: Ctx, t: number\)/, "the drawings do not take time");
  assert.match(art, /play/);
  assert.match(art, /reducedMotion\(\)/);
});

test("projects: coverflow without arrows; drag, swipe, dots or a side card move it", () => {
  const src = read("src/components/shell/ProjectCarousel.tsx");
  assert.doesNotMatch(src, /aria-label="(Previous|Next) project"/, "the arrows are back");
  assert.match(src, /cc-dot/);
  assert.match(css(), /\.carousel-stage \{[^}]*perspective/);
  assert.match(css(), /\.cc-right \{[^}]*rotateY\(/);
});
