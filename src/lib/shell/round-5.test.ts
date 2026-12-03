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

test("services glide and snap: native scrolling, controls on top, the page scrolls on at the ends", () => {
  const rolo = read("src/components/shell/ServicesRolodex.tsx");
  assert.match(rolo, /aria-label="Previous service"/);
  assert.match(rolo, /aria-label="Next service"/);
  assert.doesNotMatch(rolo, /addEventListener\("wheel"/, "no wheel hijack");
  assert.ok(rolo.indexOf('className="rolo-bar"') < rolo.indexOf('className="rolo-snap"'), "controls sit above the faces");
  assert.match(css(), /\.rolo-snap \{[^}]*scroll-snap-type: y mandatory/);
  assert.match(css(), /\.rolo-snap \{[^}]*overscroll-behavior: auto/);
});

test("service pictures loop on hover, on the home scroller and the /services cards", () => {
  assert.match(read("src/components/shell/ServiceCards.tsx"), /data-kind=/);
  assert.match(read("src/components/shell/ServicesRolodex.tsx"), /data-kind=/);
  for (const k of ["app", "web", "tool", "data", "ai", "video", "team"]) {
    assert.match(css(), new RegExp(`\\[data-kind="${k}"\\] \\{ animation-name`), k);
  }
});

test("projects: coverflow without arrows; drag, swipe, dots or a side card move it", () => {
  const src = read("src/components/shell/ProjectCarousel.tsx");
  assert.doesNotMatch(src, /aria-label="(Previous|Next) project"/, "the arrows are back");
  assert.match(src, /cc-dot/);
  assert.match(css(), /\.carousel-stage \{[^}]*perspective/);
  assert.match(css(), /\.cc-right \{[^}]*rotateY\(/);
});
