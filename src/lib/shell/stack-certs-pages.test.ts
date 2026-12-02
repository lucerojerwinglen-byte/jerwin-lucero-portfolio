import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { skills } from "@/content/data/skills";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { credentials } from "@/content/data/credentials";
import { anthropicCerts, certTotal } from "@/content/home/home";

// /stack and /certifications, 2026-12-01: Jerwin picked Stack C "Where I used it" (without the
// Spoken group) and Certifications A "Issuer groups" from the preview
// https://claude.ai/artifact/XxrE1inAFhULtfaPMp6Rto (ADR 0019).
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

/* ------------------------------------------------------------------ stack */

test("Spoken is gone from the stack", () => {
  assert.ok(!skills.some((g) => g.category === "Spoken"));
});

test("every 'used in' entry points at a real project or job, so no link is dead", () => {
  const ids = new Set([...projects.map((p) => p.slug), ...experience.map((e) => e.id)]);
  for (const g of skills) for (const s of g.items) for (const u of s.usedIn ?? []) assert.ok(ids.has(u), `${s.name}: ${u}`);
});

// ADR 0031 (2026-12-02): the stack is isometric plates; the title highlights STACK.
test("/stack: Tech STACK title, isometric plates, the tool named on the side, ChatGPT in AI", () => {
  const page = read("src/app/(shell)/stack/page.tsx");
  assert.match(page, /<StackLayers plates=\{plates\} \/>/);
  assert.match(page, /Tech[\s\S]*<mark className="stack-mark">[\s\S]*STACK/);
  const src = read("src/components/shell/StackLayers.tsx");
  assert.match(src, /className="sl-read"/, "no readout beside the stack");
  assert.match(src, /onPointerEnter=\{\(\) => setTile\(/);
  assert.match(src, /onFocus=/, "tiles are not reachable by keyboard");
  const css = read("src/styles/shell.css");
  assert.match(css, /\.sl-scene \{[^}]*rotateX\(60deg\) rotateZ\(-38deg\)/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.sl-plate/);
  const ai = skills.find((g) => g.category === "AI / ML")!.items.map((i) => i.name);
  for (const n of ["Claude", "ChatGPT", "Gemini"]) assert.ok(ai.includes(n), `${n} is not in the AI layer`);
});

/* --------------------------------------------------------- certifications */

test("/certifications: Anthropic as one group with its fanned certificates, each with verify and pdf", () => {
  const src = read("src/components/shell/CertificationGroups.tsx");
  assert.match(read("src/app/(shell)/certifications/page.tsx"), /<CertificationGroups /);
  assert.match(src, /cert-deck/);
  assert.match(src, /anthropicCerts\.map/);
  assert.match(src, /verify ↗/);
  assert.match(src, /pdf ↗/);
});

test("/certifications: every other credential gets its own card with a logo, never a letter", () => {
  const src = read("src/components/shell/CertificationGroups.tsx");
  assert.match(src, /credentials\.map/);
  assert.match(src, /<Award /, "issuers without a logo need the award icon");
  assert.doesNotMatch(src, /issuer\[0\]/, "a letter placeholder");
  assert.doesNotMatch(read("src/components/shell/Sections.tsx"), /c\.issuer\[0\]/, "the homepage still shows a letter");
});

test("one certification count everywhere: sidebar, homepage and page all count every item", () => {
  assert.equal(certTotal, anthropicCerts.length + credentials.length);
  assert.match(read("src/components/shell/Sidebar.tsx"), /count: certTotal/);
  assert.match(read("src/components/shell/Sections.tsx"), /pad\(certTotal\)/);
  assert.match(read("src/app/(shell)/certifications/page.tsx"), /certifications and/);
});
