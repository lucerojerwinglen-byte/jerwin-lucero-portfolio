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

test("/stack: chip rows where picking a tool shows where it was used", () => {
  assert.match(read("src/app/(shell)/stack/page.tsx"), /<StackUsage /);
  const src = read("src/components/shell/StackUsage.tsx");
  assert.match(src, /aria-pressed/, "the chips are not buttons that say which one is picked");
  assert.match(src, /aria-live/, "a screen reader is not told what was picked");
  assert.match(src, /\/projects\/\$\{/, "projects do not link to their case study");
  assert.match(src, /\/experience/, "jobs do not link to Experience");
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
