import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { skills } from "@/content/data/skills";
import { site } from "@/content/data/site";
import { formatPostDate } from "@/lib/blog";

// #27 (ADR 0011): the /resume page is retired. The PDF stays as a frozen file.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const exists = (p: string) => existsSync(join(root, p));

function files(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const p = `${dir}/${name}`;
    return statSync(join(root, p)).isDirectory() ? files(p) : [p];
  });
}

test("the page, its components and the PDF pipeline are gone", () => {
  for (const p of [
    "src/app/resume",
    "src/components/doc",
    "src/components/web/Viewer.tsx",
    "src/components/web/Outline.tsx",
    "src/components/web/WebSheet.tsx",
    "src/lib/document",
    "scripts/generate-resume-pdf.ts",
    "src/content/resume-lock.json",
  ]) {
    assert.ok(!exists(p), `${p} still exists`);
  }
  assert.equal(JSON.parse(read("package.json")).scripts.pdf, undefined, "npm run pdf still defined");
});

test("old /resume links land on the PDF, temporarily, so the page could come back", () => {
  const config = read("next.config.ts");
  assert.match(config, /source: "\/resume",\s*destination: site\.resumePdfPath,\s*permanent: false/);
});

test("the frozen PDF is still there: two A4 pages", () => {
  const pdf = readFileSync(join(root, "public", site.resumePdfPath));
  const counts = [...pdf.toString("latin1").matchAll(/\/Count (\d+)/g)].map((m) => Number(m[1]));
  assert.equal(Math.max(...counts), 2);
});

test("nothing on the site links to /resume any more", () => {
  const src = ["src/app", "src/components", "src/content", "src/lib"]
    .flatMap(files)
    .filter((p) => /\.(tsx?|txt)$/.test(p) && !p.endsWith(".test.ts"));
  for (const f of src) assert.doesNotMatch(read(f), /["'`]\/resume["'`#]/, f);
});

test("blog dates print as '4 Nov 2026', with no timezone drift", () => {
  assert.equal(formatPostDate("2026-11-04"), "4 Nov 2026");
  assert.equal(formatPostDate("2027-01-31"), "31 Jan 2027");
});

test("every skill's evidence points at a project or job that exists", () => {
  // Moved from the résumé's tests: the homepage Stack's "used in" links still depend on it.
  const ids = new Set([...projects.map((p) => p.slug), ...experience.map((e) => e.id)]);
  const dangling = skills
    .flatMap((g) => g.items)
    .flatMap((s) => (s.usedIn ?? []).filter((id) => !ids.has(id)).map((id) => `${s.name} → ${id}`));
  assert.deepEqual(dangling, []);
});
