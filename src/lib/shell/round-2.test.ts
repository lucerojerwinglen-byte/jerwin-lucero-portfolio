import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { hero, now } from "@/content/home/home";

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
  for (const p of ["about", "projects", "experience", "certifications", "stack", "services", "collabs", "links", "gear", "resources"])
    assert.ok(exists(`src/app/(shell)/${p}/page.tsx`), `${p} is outside the shared layout`);
  assert.ok(exists("src/app/(shell)/blog/page.tsx"), "the blog list is outside the shared layout");
  assert.ok(exists("src/app/(shell)/blog/[slug]/page.tsx"), "blog posts are inside the shared layout too (cleanup: Jerwin picked A)");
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

test("sidebar A: five essentials up top in order, everything else under More", () => {
  const src = read("src/components/shell/Sidebar.tsx");
  const main = /const MAIN: Item\[\] = \[([\s\S]*?)\];/.exec(src)?.[1] ?? "";
  const more = /const MORE: Item\[\] = \[([\s\S]*?)\];/.exec(src)?.[1] ?? "";
  const labels = (s: string) => [...s.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(labels(main), ["Home", "Projects", "About me", "Blog", "Services"]);
  assert.deepEqual(labels(more), ["Experience", "Stack", "Certifications", "Collabs", "Links", "Gear", "Resources"]);
  assert.match(src, /aria-expanded=\{moreOpen\}/, "the More toggle must say whether it is open");
  assert.match(src, /aria-controls="nav-more"/);
});

/* ------------------------------------------------------------------ hero */

test("the bio is the approved hero: an AI-native full-stack developer, typed in a pill, with logo pills", () => {
  assert.equal(
    hero.paragraphs[0],
    "I’m a {AI-native full-stack developer} who loves turning *ideas* into [web] & [mobile] apps, and I’m genuinely excited about [Claude+ChatGPT+Gemini|generative AI].",
  );
  assert.equal(hero.paragraphs[1], "Always *curious*, always *learning*, always *believing* in what’s next.");
  const sections = read("src/components/shell/Sections.tsx");
  assert.match(sections, /<HeroText text=\{p\} \/>/);
  assert.doesNotMatch(sections, /site\.summary/, "the old summary paragraph is still on the homepage");
  assert.match(read("src/styles/shell.css"), /\.typed\s*\{[^}]*animation:\s*typed-loop/);
});

/* ----------------------------------------------------------- icon motion */

test("dealt icons are used in Experience, Stack and the hero's AI logos", () => {
  const sections = read("src/components/shell/Sections.tsx");
  assert.match(sections, /<DealList/);
  assert.match(sections, /function Experience[\s\S]*<DealRow/);
  assert.match(sections, /function Stack[\s\S]*<DealRow/);
  assert.match(read("src/components/shell/Pages.tsx"), /<DealRow/, "/experience has no dealt icons");
  assert.match(read("src/styles/shell.css"), /\.ai-dot\s*\{[^}]*transition:[^}]*var\(--spring\)/);
  const deal = read("src/components/shell/Deal.tsx");
  assert.match(deal, /reducedMotion\(\)/, "ignores Reduce motion");
  assert.match(deal, /innerHeight \* 0\.7/, "scroll does not pick the row like the reference");
  assert.match(deal, /"Escape"/);
  for (const job of experience) assert.ok(job.stack && job.stack.length > 0, `${job.id} has no stack to deal`);
});

/* ------------------------------------------------------------- right now */

test("the stats row is gone; 'Right now' shows three current facts", () => {
  const sections = read("src/components/shell/Sections.tsx");
  assert.doesNotMatch(sections, /function Metrics|stats\.map/);
  assert.match(sections, /export function RightNow/);
  assert.deepEqual(
    now.map((n) => n.kicker),
    ["Building", "Day job", "Learning"],
  );
  assert.doesNotMatch(read("src/app/(shell)/page.tsx"), /<Metrics \/>/);
  assert.match(read("src/app/(shell)/page.tsx"), /<RightNow \/>/);
});

/* --------------------------------------------------------- mascot banner */

test("one banner: Ottie brings Tambi a gift, linking to both live apps", () => {
  const src = read("src/components/shell/Sections.tsx");
  const featured = /export function Featured\(\)[\s\S]*?\n\}/.exec(src)?.[0] ?? "";
  assert.match(featured, /<MascotDelivery \/>/);
  assert.doesNotMatch(featured, /barato/, "Barato is still a banner");
  const tambi = projects.find((p) => p.slug === "tambi");
  assert.equal(tambi?.liveUrl, "https://tambiapp.vercel.app");
  assert.match(featured, /lovewin\.liveUrl/);
  assert.match(featured, /tambi\.liveUrl/);
  for (const f of ["public/images/mascots/ottie-gift.webp", "public/images/mascots/ottie-laugh.webp", "public/images/mascots/tambi-happy.webp", "public/images/mascots/tambi-love.webp"])
    assert.ok(exists(f), `${f} missing`);
  const css = read("src/styles/shell.css");
  assert.match(css, /@keyframes delivery-hop/);
  assert.match(css, /:root\[data-motion="reduce"\][^{]*\.delivery/, "the scene ignores the site's own Reduce motion setting");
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
