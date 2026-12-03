import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { hero } from "@/content/home/home";

// Round 2 (ADR 0012): Jerwin's second list of improvements, built in one session.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const exists = (p: string) => existsSync(join(root, p));
function files(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const p = `${dir}/${name}`;
    return statSync(join(root, p)).isDirectory() ? files(p) : [p];
  });
}
const source = ["src/app", "src/components", "src/content", "src/lib"]
  .flatMap(files)
  .filter((p) => /\.(tsx?|txt|md)$/.test(p) && !p.endsWith(".test.ts"));

/* ------------------------------------------------------------ page change */

test("the shell lives in one shared layout, so a page change keeps the sidebar and sky in place", () => {
  assert.match(read("src/app/(shell)/layout.tsx"), /<Shell>\{children\}<\/Shell>/);
  assert.doesNotMatch(read("src/components/shell/Pages.tsx"), /<Shell>/, "PageShell still builds its own shell");
  assert.doesNotMatch(read("src/app/(shell)/page.tsx"), /<Shell>/, "the homepage still builds its own shell");
  for (const p of ["about", "projects", "experience", "certifications", "stack", "services", "links", "resources"])
    assert.ok(exists(`src/app/(shell)/${p}/page.tsx`), `${p} is outside the shared layout`);
});

test("exactly like Mar Wie Ang: one pixel dissolve on the first load, content rising in on every page", () => {
  const shell = read("src/components/shell/Shell.tsx");
  assert.match(shell, /<PageDither \/>/);
  const dither = read("src/components/shell/PageDither.tsx");
  assert.match(dither, /useLayoutEffect\(/);
  assert.match(dither, /\}, \[\]\);/, "the dissolve must run once per load, not per page");
  const css = read("src/styles/shell.css");
  assert.match(css, /\.dither-cover\s*\{[^}]*animation:\s*0s linear 2\.5s forwards dither-failsafe/);
  assert.match(
    css,
    /\.column > :first-child > \*,\s*\.column > :not\(:first-child\)\s*\{[^}]*animation:\s*0\.56s cubic-bezier\(0\.22, 1, 0\.36, 1\) backwards rise-in/,
  );
  assert.match(css, /@keyframes rise-in\s*\{\s*0%\s*\{\s*opacity: 0;\s*transform: translateY\(14px\) scale\(0\.985\)/);
  assert.match(read("src/lib/shell/theme.ts"), /startViewTransition/, "the theme switch keeps its own dissolve");
});

/* --------------------------------------------------------------- courses */

test("/courses is gone, with nothing linking to it", () => {
  assert.ok(!exists("src/app/courses") && !exists("src/app/(shell)/courses"));
  for (const f of source) assert.doesNotMatch(read(f), /["'`]\/courses["'`#]/, f);
});

/* --------------------------------------------------------------- sidebar */

// ADR 0023 replaced "Main + More" with three labelled groups, every page always visible.
test("sidebar: three labelled groups (Me, Work, Toolkit) list every page, with no More fold", () => {
  const src = read("src/components/shell/Sidebar.tsx");
  const groups = /const GROUPS: Group\[\] = \[([\s\S]*?)\n\];/.exec(src)?.[1] ?? "";
  const names = [...groups.matchAll(/title: "([^"]+)"/g)].map((m) => m[1]);
  const labels = [...groups.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(names, ["Me", "Work", "Toolkit"]);
  // Blog left in ADR 0020; Collabs and Gear in ADR 0021.
  assert.deepEqual(labels, [
    "Home", "About me", "Services",
    "Projects", "Experience", "Links",
    "Stack", "Certifications", "Resources",
  ]);
  assert.doesNotMatch(src, /moreOpen|nav-more|const MORE/, "the More fold is gone");
  assert.doesNotMatch(read("src/styles/shell.css"), /\.nav-more/, "the More styles are gone");
  assert.match(src, /className="nav-label"/, "each group shows its label");
});

/* ------------------------------------------------------------------ hero */

test("the bio is the approved hero: a software engineer, typed in a pill, with a logo stack for AI", () => {
  assert.equal(
    hero.paragraphs[0],
    // ADR 0024 (2026-12-02): general-purpose bio, Jerwin picked option A.
    "I’m a {software engineer} who loves turning *ideas* into apps people actually use. I’m genuinely excited about what [Claude+ChatGPT+Gemini|AI] makes possible, and I learn best by *building* the real thing and watching people use it.",
  );
  assert.equal(hero.paragraphs[1], "Always *curious*, always *learning*, always *believing* in what’s next.");
  const sections = read("src/components/shell/Sections.tsx");
  assert.match(sections, /<HeroText text=\{p\} \/>/);
  assert.doesNotMatch(sections, /site\.summary/, "the old summary paragraph is still on the homepage");
  // Round 5 (ADR 0034): like the reference bio, the role is an icon pill and does not type.
  assert.match(sections, /Code2/);
  assert.doesNotMatch(read("src/styles/shell.css"), /typed-loop/);
});

/* ----------------------------------------------------------- icon motion */

// Round 3 (ADR 0015): the homepage's Experience became sliding rows and its Stack a CSS fan;
// /experience keeps the dealt icons.
test("dealt icons are used on /experience and in the hero's AI logos", () => {
  assert.match(read("src/components/shell/Pages.tsx"), /<DealRow/, "/experience has no dealt icons");
  assert.match(read("src/styles/shell.css"), /\.ai-dot\s*\{[^}]*transition:[^}]*var\(--spring\)/);
  const deal = read("src/components/shell/Deal.tsx");
  assert.match(deal, /reducedMotion\(\)/, "ignores Reduce motion");
  assert.match(deal, /innerHeight \* 0\.7/, "scroll does not pick the row like the reference");
  assert.match(deal, /"Escape"/);
  for (const job of experience) assert.ok(job.stack && job.stack.length > 0, `${job.id} has no stack to deal`);
});

/* ------------------------------------------------------------- right now */

// Round 3 (ADR 0015): "Right now" went stale by hand, so Services replaced it (round-3.test.ts).
test("the stats row stays gone, and so does the hand-kept 'Right now'", () => {
  const sections = read("src/components/shell/Sections.tsx");
  assert.doesNotMatch(sections, /function Metrics|stats\.map|function RightNow/);
  assert.doesNotMatch(read("src/app/(shell)/page.tsx"), /<Metrics \/>|<RightNow \/>/);
});

/* --------------------------------------------------------- mascot banner */

// Round 3 (ADR 0015): the banner duplicated the project list, so the carousel replaced it.
// Round 4 (ADR 0016) took Ottie and Tambi off the cards too.
test("the banner is gone, the mascots with it, and Tambi's live link stays", () => {
  const src = read("src/components/shell/Sections.tsx");
  assert.doesNotMatch(src, /export function Featured|MascotDelivery/);
  const tambi = projects.find((p) => p.slug === "tambi");
  assert.equal(tambi?.liveUrl, "https://tambiapp.vercel.app");
  assert.doesNotMatch(read("src/styles/shell.css"), /\.mascot\b|\.delivery\b/, "mascot styles are still around");
});

/* --------------------------------------------------------------- content */

test("content matches the new CV, made general: no Special Olympics tailoring, no QA pitch, no phone number", () => {
  assert.doesNotMatch(site.summary, /QA/);
  assert.doesNotMatch(site.focus, /QA/);
  const sagility = experience.find((e) => e.id === "sagility")!;
  assert.ok(sagility.bullets!.some((b) => /CPT Tools/.test(b) && /10\+ users/.test(b)), "CPT Tools ownership missing");
  assert.ok(experience.some((e) => e.role === "Web Developer & Product Owner"), "independent work missing");
  for (const f of source) {
    const text = read(f);
    assert.doesNotMatch(text, /Special Olympics|Available January 2027|Asia Pacific/i, f);
    assert.doesNotMatch(text, /0993[\s-]?922/, `${f} shows the phone number`);
  }
});

test("the résumé PDF is the general version: still two pages, nothing tailored", () => {
  const pdf = readFileSync(join(root, "public", site.resumePdfPath)).toString("latin1");
  const counts = [...pdf.matchAll(/\/Count (\d+)/g)].map((m) => Number(m[1]));
  assert.equal(Math.max(...counts), 2);
  // Edge writes the title as UTF-16BE hex; the old Rev. 7 file said "Résumé — Jerwin Lucero".
  const hex = /\/Title <FEFF([0-9A-F]+)>/.exec(pdf)?.[1] ?? "";
  const title = String.fromCharCode(...(hex.match(/.{4}/g) ?? []).map((h) => parseInt(h, 16)));
  assert.equal(title, "Jerwin Glen A. Lucero — Résumé");
});
