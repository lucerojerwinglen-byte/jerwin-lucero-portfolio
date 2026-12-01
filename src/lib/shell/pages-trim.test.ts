import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Jerwin's calls on the small pages, 2026-12-01 (ADR 0021): Gear (six empty slots) and Collabs
// (a heading and a button that Services and Contact already cover) are removed; Links shows the
// social networks' real logos, like the homepage socials.
const has = (p: string) => existsSync(join(process.cwd(), p));
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("Gear and Collabs are gone, with their code", () => {
  for (const p of [
    "src/app/(shell)/gear",
    "src/app/(shell)/collabs",
    "src/content/home/pages.ts",
    "src/components/shell/Pages2.tsx",
    "src/components/shell/GearImage.tsx",
  ])
    assert.ok(!has(p), p);
  const side = read("src/components/shell/Sidebar.tsx");
  assert.doesNotMatch(side, /\/gear|\/collabs/);
});

test("old links still land somewhere: /gear on the homepage, /collabs on Services", () => {
  const cfg = read("next.config.ts");
  assert.match(cfg, /source: "\/gear",\s*destination: "\/",\s*permanent: false/);
  assert.match(cfg, /source: "\/collabs",\s*destination: "\/services",\s*permanent: true/);
});

test("Links: GitHub, Facebook, Instagram and X show their own logos, not a generic @", async () => {
  const src = read("src/content/home/links.ts");
  assert.doesNotMatch(src, /AtSign/);
  for (const si of ["siGithub", "siFacebook", "siInstagram", "siX"]) assert.match(src, new RegExp(`brand: ${si}\\b`), si);
  assert.match(read("src/app/(shell)/links/page.tsx"), /brand\.path/);
});
