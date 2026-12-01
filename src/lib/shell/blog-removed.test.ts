import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// The blog is off the site (Jerwin, 2026-12-01; ADR 0020). Old /blog links land on the homepage
// through a temporary redirect, so the blog could come back later.
const has = (p: string) => existsSync(join(process.cwd(), p));
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("the blog pages, posts and post loader are gone", () => {
  for (const p of ["src/app/(shell)/blog", "src/content/blog", "src/lib/blog.ts"]) assert.ok(!has(p), p);
});

test("nothing links to /blog: sidebar, homepage, sitemap, llms.txt, home content", () => {
  for (const p of [
    "src/components/shell/Sidebar.tsx",
    "src/components/shell/Sections.tsx",
    "src/app/(shell)/page.tsx",
    "src/app/sitemap.ts",
    "src/lib/home/profile.ts",
    "src/content/home/home.ts",
  ])
    assert.doesNotMatch(read(p), /\/blog|<Blog \/>/, p);
});

test("old /blog links redirect to the homepage, temporarily", () => {
  const cfg = read("next.config.ts");
  for (const src of ['"/blog"', '"/blog/:slug*"'])
    assert.match(cfg, new RegExp(`source: ${src.replace(/[/*]/g, "\\$&")},\\s*destination: "/",\\s*permanent: false`), src);
});
