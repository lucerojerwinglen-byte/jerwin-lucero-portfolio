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

// ADR 0024 (2026-12-02) reverses ADR 0019's pick-to-see panel: plain chips, with motion.
test("/stack: plain chip rows with motion; no pick-to-see panel", () => {
  assert.match(read("src/app/(shell)/stack/page.tsx"), /<StackChips /);
  const src = read("src/components/shell/StackChips.tsx");
  assert.doesNotMatch(src, /aria-pressed|<button|"use client"|useState/, "the chips are interactive again");
  assert.match(src, /--d/, "chips have no stagger delay");
  const css = read("src/styles/shell.css");
  assert.match(css, /\.su-chip:hover/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.su-chip/, "reduced motion is not respected");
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
