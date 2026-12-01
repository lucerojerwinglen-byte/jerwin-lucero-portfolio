import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The Services page, 2026-12-01: Jerwin picked "minimal" from the preview
// (https://claude.ai/artifact/ER6Xm26CCmBYqKfhTWNCm8): the seven homepage services as pixel
// cards, then the inquiry form. No prices, no price line, no per-card tag, no extras.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const page = () => read("src/app/(shell)/services/page.tsx");

test("/services shows the seven homepage services as pixel cards, then the inquiry form", () => {
  const src = page();
  assert.match(src, /offerings/, "the page does not use the approved homepage services");
  assert.match(src, /<ServiceCards /);
  assert.ok(src.indexOf("<ServiceCards") < src.indexOf("<Inquiry"), "the form comes after the services");
  const cards = read("src/components/shell/ServiceCards.tsx");
  assert.match(cards, /<PixelArt kind=\{s\.kind\} play=/, "the drawings do not play on hover");
  assert.match(cards, /svc-card/, "not the homepage's card");
});

test("/services has no placeholders, prices or extras", () => {
  const src = page();
  assert.doesNotMatch(src, /Service slot|Coming soon|Quoted per project|₱|How it works|Questions/);
  // pages.ts and Pages2.tsx went with Gear (ADR 0021); while they exist, the old list must not.
  const gone = (f: string, re: RegExp, why: string) => {
    if (existsSync(join(process.cwd(), f))) assert.doesNotMatch(read(f), re, why);
  };
  gone("src/content/home/pages.ts", /export const services\b|interface Service\b|services: \d/, "the old empty price list is still there");
  gone("src/components/shell/Pages2.tsx", /export function Services\b/, "the old services grid is still there");
  assert.ok(!existsSync(join(process.cwd(), "src/components/shell/ServiceArt.tsx")), "the slot art is unused");
});
