import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { hero, jobFacts, offerings } from "@/content/home/home";
import { carouselShots } from "@/content/home/gallery";
import { brandOnly } from "@/lib/logos";

// Round 4 (ADR 0016): Jerwin's notes on the round-3 build, decided on the round-4 preview
// (https://claude.ai/artifact/7TkdAJRFscvYsJqbfkPf9s). The homepage should feel short: every
// section has its own page, so the homepage shows a compact version.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const has = (p: string) => existsSync(join(root, p));
const pub = (p: string) => has(`public${p}`);
const fn = (src: string, name: string) => new RegExp(`export (?:async )?function ${name}\\b[\\s\\S]*?\\n\\}`).exec(src)?.[0] ?? "";
const sections = () => read("src/components/shell/Sections.tsx");
const css = () => read("src/styles/shell.css");

test("hero: photo top-aligned with the name, social buttons under the photo, bio unchanged", () => {
  const id = fn(sections(), "Identity");
  assert.match(id, /className="identity-side"[\s\S]*?<DitherPortrait[\s\S]*?<SocialLinks \/>/, "socials are not under the photo");
  assert.match(css(), /\.identity \{[^}]*align-items: flex-start/, "the photo is not aligned with the name");
  assert.equal(
    hero.paragraphs[0],
    "I’m a {software engineer} who loves turning *ideas* into apps people actually use. I’m genuinely excited about what [Claude+ChatGPT+Gemini|AI] makes possible, and I learn best by *building* the real thing and watching people use it.",
  );
});

test("social buttons are plain black; the contact section shows every name without hovering", () => {
  const links = read("src/components/shell/SocialLinks.tsx");
  assert.doesNotMatch(links, /\.hex/, "brand colours are back");
  assert.match(css(), /\.soc \{[^}]*background: #111113/);
  assert.match(fn(sections(), "LetsBuild"), /<SocialLinks labeled \/>/);
  assert.match(css(), /\.soc-labeled \.soc-name \{[^}]*position: static/, "names only show on hover at the bottom");
  assert.ok(!has("src/components/shell/SocialDeck.tsx"), "the old deck is still around");
});

// Round 5 (ADR 0017) replaced "arrows, snap, moves only when asked" with a slow drift and no
// arrows; that behaviour is checked in round-5.test.ts.
test("services: every service has its own pixel drawing; the old list + panel is gone", () => {
  const art = read("src/components/shell/PixelArt.tsx");
  for (const o of offerings) assert.match(art, new RegExp(`\\b${o.kind}\\(`), `${o.title} has no drawing`);
  assert.ok(!has("src/components/shell/ServicesPanel.tsx"));
});

test("projects carousel: Ottie and Tambi are gone; Lovewin and Tambi show their own logos", () => {
  const src = read("src/components/shell/ProjectCarousel.tsx");
  assert.doesNotMatch(src, /Mascot|ottie|tambi-happy/);
  assert.doesNotMatch(css(), /\.is-front \.ottie|\.tambi-heart/);
  for (const slug of ["lovewin", "tambi"]) {
    const shot = carouselShots[slug];
    assert.ok(shot.logo, `${slug} still shows a screenshot`);
    assert.ok(pub(shot.src), `${shot.src} missing`);
  }
});

// The still pipeline built here was removed in round 5 (ADR 0017); see round-5.test.ts.
test("the self-playing workflow stepper never comes back", () => {
  assert.ok(!has("src/components/shell/Workflow.tsx"));
});

test("experience timeline: real Sagility and BU logos, an icon (never a letter) for independent work, one key point each", () => {
  assert.equal(jobFacts.sagility.logo, "/logos/companies/sagility.svg");
  assert.ok(pub(jobFacts.sagility.logo!));
  assert.ok(pub(jobFacts["bu-nlp"].logo!));
  assert.equal(jobFacts.independent.icon, "code");
  const exp = fn(sections(), "Experience");
  assert.match(exp, /className="timeline"/);
  assert.doesNotMatch(exp, /initial|job\.org\[0\]/, "a letter placeholder is back");
  assert.match(exp, /bullets\.slice\(0, 1\)/);
  assert.ok(!has("src/components/shell/ExperienceList.tsx"));
});

test("experience tools deal out on hover like the Stack fan, and only real brand logos are dealt", () => {
  assert.deepEqual(brandOnly(["SQL", "React", "manual testing", "Workday"]), ["React", "Workday"]);
  assert.match(fn(sections(), "Experience"), /brandOnly\(job\.stack/);
  assert.match(css(), /\.tl-job:is\(:hover, :focus-within\) \.tl-fan/);
});
