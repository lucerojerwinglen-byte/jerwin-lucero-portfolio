import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// 2026-12-03 repo cleanup: the README describes the site as it is, and old planning files are gone.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");

test("the README names the live pages and does not describe features that were removed", () => {
  const readme = read("README.md");
  for (const page of ["About", "Projects", "Services", "Stack", "Certifications", "Resources", "Experience", "Links"])
    assert.ok(readme.includes(page), `README does not mention ${page}`);
  assert.match(readme, /Mayon/);
  assert.match(readme, /docs\/adr\/README\.md/, "README does not point at the decision log");
  for (const gone of [/MDX/i, /blog/i, /command palette/i, /cmdk/i, /typing speed test/i])
    assert.doesNotMatch(readme, gone, `README still mentions ${gone}`);
  // Every npm script it tells you to run exists.
  const scripts = Object.keys(JSON.parse(read("package.json")).scripts);
  for (const m of readme.matchAll(/npm run ([\w:-]+)/g)) assert.ok(scripts.includes(m[1]), `no npm script "${m[1]}"`);
});

test("old planning files (August motion plans and design critiques) are removed", () => {
  assert.ok(!existsSync(join(root, "plans")), "plans/ is still there");
  assert.ok(!existsSync(join(root, ".impeccable/critique")), ".impeccable/critique is still there");
});

test("the contact form's example address is the site's own email", async () => {
  const { site } = await import("@/content/data/site");
  const example = read(".env.example");
  assert.match(example, new RegExp(`^CONTACT_TO_EMAIL=${site.email.replace(".", "\.")}$`, "m"));
  assert.doesNotMatch(example, /jerwinglen0427/);
});

test("DESIGN.md and PRODUCT.md (they described the retired résumé page and a QA target) are gone, and nothing points at them", () => {
  for (const f of ["DESIGN.md", "PRODUCT.md", ".impeccable/design.json"]) assert.ok(!existsSync(join(root, f)), `${f} is still there`);
  assert.doesNotMatch(read("src/lib/shell/brain.ts"), /DESIGN\.md|PRODUCT\.md/, "the /resources viewer still lists them");
  assert.doesNotMatch(read("CONTEXT.md"), /DESIGN\.md|PRODUCT\.md|`plans\/`/, "CONTEXT.md still links them");
});
