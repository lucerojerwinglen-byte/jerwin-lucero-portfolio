import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { hero } from "@/content/home/home";
import { thumbOf } from "@/content/home/gallery";
import { site } from "@/content/data/site";

// The pages round, 2026-12-02 (ADR 0024-0026): Jerwin picked every item from a clickable preview.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const has = (p: string) => existsSync(join(root, "public", p));

/* ------------------------------------------------------------------- home */

test("the bio is option A: general purpose, AI still in it", () => {
  assert.equal(
    hero.paragraphs[0],
    "I’m a {software engineer} who loves turning *ideas* into apps people actually use. I’m genuinely excited about what [Claude+ChatGPT+Gemini|AI] makes possible, and I learn best by *building* the real thing and watching people use it.",
  );
  assert.equal(hero.paragraphs[1], "Always *curious*, always *learning*, always *believing* in what’s next.");
  assert.doesNotMatch(hero.paragraphs.join(" "), /AI-native|full-stack/i);
  assert.equal(site.role, "Software Engineer · Web · Data · AI");
});

test("More work: the kind of work is in the card text, never on the art", () => {
  const sections = read("src/components/shell/Sections.tsx");
  const card = /function WorkCard[\s\S]*?\n}\n/.exec(sections)?.[0] ?? "";
  const cover = /<span className="work-cover">[\s\S]*?<\/span>\s*<span className="work-text">/.exec(card)?.[0] ?? "";
  assert.ok(cover.length > 0, "the cover block was not found");
  assert.doesNotMatch(cover, /work-kind/, "the label is on top of the drawing again");
  assert.match(card, /<span className="work-text">\s*<span className="work-kind">/);
  assert.match(read("src/styles/shell.css"), /\.work-sub \{[^}]*-webkit-line-clamp: 3/, "text lengths differ again");
});

/* --------------------------------------------------------------- projects */

test("every project has a picture that exists: the real app icon for Lovewin and Tambi, a dithered cover for the rest", () => {
  for (const p of projects) {
    const t = thumbOf(p.slug);
    assert.ok(has(t.src), `${p.slug}: ${t.src} is missing`);
    assert.equal(t.icon, p.slug === "lovewin" || p.slug === "tambi", `${p.slug}: icon or cover`);
  }
});

test("/projects rows: icon on its brand colour, hover slides, springs and shows an arrow; reduced motion is respected", () => {
  const css = read("src/styles/shell.css");
  assert.match(css, /\.project-row:hover \{[^}]*translateX/);
  assert.match(css, /\.project-row:hover \.thumb-art/);
  assert.match(css, /\.project-row:hover \.row-go/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.project-row/);
  assert.match(read("src/components/shell/Sections.tsx"), /thumb-icon/);
});

/* ------------------------------------------------------------------ about */

test("/about: Ask. Prove. Ship. replaces 'What I do'; the draft Roots line is not there", () => {
  const src = read("src/app/(shell)/about/page.tsx");
  assert.match(src, /Ask\. Prove\. Ship\./);
  for (const w of ["Ask", "Prove", "Ship"]) assert.match(src, new RegExp(`title: "${w}"`));
  assert.doesNotMatch(src, /What I do|Roots|Ligao/);
  for (const a of ["ask", "prove", "ship"]) assert.ok(has(`images/art/${a}.png`), a);
});

test("/about: the path is true to the content files", () => {
  const src = read("src/app/(shell)/about/page.tsx");
  assert.ok(projects.some((p) => p.slug === "revelio" && p.year === 2021), "Revelio 2021");
  assert.ok(projects.some((p) => p.slug === "biasx" && p.year === 2024), "BiasX 2024");
  assert.ok(experience.some((e) => e.id === "sagility" && e.start === "2025-08"), "Sagility Aug 2025");
  assert.match(src, /Lovewin and Tambi listed on App Builders PH/);
});

test("Tambi is listed on App Builders PH too, in the content", () => {
  const tambi = projects.find((p) => p.slug === "tambi");
  assert.match(tambi?.details ?? "", /Listed on App Builders PH/);
});

/* ------------------------------------------------------------- experience */

test("/experience: Stack and Education are gone; bullets show three, then 'Show more'", () => {
  const pages = read("src/components/shell/Pages.tsx");
  const list = /export function ExperienceList[\s\S]*$/.exec(pages)?.[0] ?? "";
  assert.doesNotMatch(list, /Education|id="stack"|skills\.map|education\.map|toolsIUse/);
  assert.match(list, /<BulletList items=\{e\.bullets\}/);
  const bl = read("src/components/shell/BulletList.tsx");
  assert.match(bl, /shown = 3/);
  assert.match(bl, /inert=\{!open\}/, "hidden bullets must not be focusable");
  assert.match(bl, /aria-expanded/);
  assert.doesNotMatch(bl, /className="collapse"/, "Tailwind's .collapse utility hides the bullets (visibility: collapse)");
});

/* ------------------------------------------------------------------ links */

test("Links: every tile's picture exists", async () => {
  const { LINKS } = await import("@/content/home/links");
  for (const g of LINKS) for (const i of g.items) assert.ok(has(i.art), `${i.label}: ${i.art}`);
});
