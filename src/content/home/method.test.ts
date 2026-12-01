import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { numberSections, sections } from "./home";

// Ticket #16 (ADR 0007) built "How I work" as Ask. Prove. Ship. Round 3 (ADR 0015) replaced it
// with the AI-native workflow, and round 5 (ADR 0017) removed that too, at Jerwin's request.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("neither 'How I work' nor the workflow that replaced it is on the homepage", () => {
  const page = read("src/app/(shell)/page.tsx");
  assert.doesNotMatch(page, /<Method \/>|<Workflow \/>/);
  assert.doesNotMatch(read("src/components/shell/Sections.tsx"), /export function (Method|Workflow)\b/);
});

test("the legacy section list still numbers 'how I work' after projects (used by older pages' anchors)", () => {
  const numbered = numberSections(sections);
  const i = numbered.findIndex((s) => s.id === "method");
  assert.equal(numbered[i - 1]?.id, "projects");
  assert.equal(numbered[i].title, "how I work");
});
