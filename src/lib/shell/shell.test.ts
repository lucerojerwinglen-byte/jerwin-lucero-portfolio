import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { BAYER, bayerAt, ditherThresholds, ease } from "./dither";
import { cloudField, paintPixels, TIERS, TILE } from "./clouds";

// ADR 0008: the shell (the Mar Wie Ang baseline). The pixel-art maths is pure, so it is
// checked here; what it looks like is checked by eye in the screenshots.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

/* ------------------------------------------------------------------ dither */

test("the Bayer matrix is a 4x4 ordered-dither matrix: each threshold 0-15 exactly once", () => {
  assert.deepEqual([...BAYER].sort((a, b) => a - b), Array.from({ length: 16 }, (_, i) => i));
});

test("Bayer thresholds sit strictly inside 0..1 and repeat every 4 pixels", () => {
  for (let y = 0; y < 8; y++)
    for (let x = 0; x < 8; x++) {
      const t = bayerAt(x, y);
      assert.ok(t > 0 && t < 1, `(${x},${y}) = ${t}`);
      assert.equal(t, bayerAt(x + 4, y + 4));
    }
});

test("the dissolve's easing starts at 0, ends at 1 and never runs backwards", () => {
  assert.equal(ease(0), 0);
  assert.equal(ease(1), 1);
  for (let i = 1; i <= 100; i++) assert.ok(ease(i / 100) >= ease((i - 1) / 100));
});

test("the page uncovers from the top: thresholds rise down the screen", () => {
  const w = 40;
  const h = 40;
  const t = ditherThresholds(w, h);
  const rowMean = (y: number) => t.slice(y * w, (y + 1) * w).reduce((a, b) => a + b, 0) / w;
  assert.ok(rowMean(0) < rowMean(h - 1), "top row should clear before the bottom row");
  assert.ok(t.every((v) => v >= 0 && v < 1.0001));
});

/* ------------------------------------------------------------------ clouds */

test("three tiers, far to near: each nearer tier sits lower, is bigger and drifts faster", () => {
  assert.equal(TIERS.length, 3);
  for (let i = 1; i < TIERS.length; i++) {
    assert.ok(TIERS[i].base > TIERS[i - 1].base, "base");
    assert.ok(TIERS[i].r[1] > TIERS[i - 1].r[1], "lobe size");
    assert.ok(TIERS[i].speed > TIERS[i - 1].speed, "speed");
  }
});

test("a cloud field is one tile wide, and every value is open sky (-1) or cloud (a finite value >= 0)", () => {
  // Not capped at 1: lobe centres and thin domes run past it and paint as solid fringe,
  // which is part of the reference look (see clouds.ts).
  const h = 60;
  for (const tier of TIERS) {
    const f = cloudField(h, tier);
    assert.equal(f.length, TILE * h);
    assert.ok(f.every((v) => v === -1 || (Number.isFinite(v) && v >= 0)), "value out of range");
    assert.ok(f.some((v) => v >= 0), "tier drew no cloud at all");
    assert.ok(f.some((v) => v === -1), "tier filled the whole sky");
  }
});

test("painted clouds are pixel art: fully opaque or fully clear, in two greys only", () => {
  const h = 40;
  const px = paintPixels(cloudField(h, TIERS[1]), h, false);
  const greys = new Set<number>();
  for (let i = 0; i < px.length; i += 4) {
    assert.ok(px[i + 3] === 0 || px[i + 3] === 255, "half-transparent pixel");
    if (px[i + 3] === 255) greys.add(px[i]);
  }
  assert.deepEqual([...greys].sort(), [218, 255]); // dithered fringe, solid body
});

/* ---------------------------------------------------------------- the css */

test("shell colours never land on bare :root or .dark, where they would repaint blog posts", () => {
  // document.css owns :root/.dark for blog posts and shares --ink, --muted and --faint with the shell.
  const css = read("src/styles/shell.css");
  const root = css.match(/(?:^|\n):root\s*\{([^}]*)\}/)?.[1] ?? "";
  assert.deepEqual(
    [...root.matchAll(/--([\w-]+)\s*:/g)].map((m) => m[1]),
    ["text-scale"],
  );
  assert.doesNotMatch(css, /(?:^|\n)\.dark\s*\{/);
  assert.match(css, /html:has\(\.shell-page\)\s*\{[^}]*--ink:/);
  assert.match(css, /html\.dark:has\(\.shell-page\)\s*\{[^}]*--ink:/);
});

test("every motion piece stands down under prefers-reduced-motion", () => {
  for (const f of [
    "src/components/shell/MayonSky.tsx",
    "src/components/shell/PixelName.tsx",
    "src/components/shell/FeatureSky.tsx",
  ]) {
    assert.match(read(f), /reducedMotion\(\)/, `${f} ignores reduced motion`);
  }
  assert.match(read("src/lib/shell/theme.ts"), /prefers-reduced-motion: reduce/);
  const css = read("src/styles/shell.css");
  const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  for (const sel of [".click-burst", ".poke-float", ".collapse"]) assert.ok(reduced.includes(sel), sel);
});

test("the click burst only fires for a real mouse's primary button", () => {
  assert.match(read("src/components/shell/ClickBurst.tsx"), /e\.pointerType !== "mouse" \|\| e\.button !== 0/);
});

test("Poke only says 'this month' for a total the server returned; otherwise it says 'Your pokes'", () => {
  const src = read("src/components/shell/Poke.tsx");
  assert.match(src, /\{mode === "local" \? "Your pokes" : "Pokes this month"\}/);
  // Global mode is entered only from a successful GET; any failure falls back to local.
  assert.match(src, /fetch\("\/api\/poke"\)[\s\S]*setMode\("global"\)[\s\S]*\.catch\(goLocal\)/);
  assert.match(src, /if \(d\.count === null\) return goLocal\(\);/, "an unconfigured counter must not read as a total");
  // Pokes still pending when the tab is hidden are sent with keepalive, not lost.
  assert.match(src, /visibilitychange/);
  assert.match(src, /keepalive: true/);
});

test("pokes count by Manila month, including at the UTC+8 midnight boundary", async () => {
  const { monthKey } = await import("./poke");
  assert.equal(monthKey(new Date("2026-11-30T15:59:59Z")), "2026-11"); // 23:59:59 in Manila
  assert.equal(monthKey(new Date("2026-11-30T16:00:00Z")), "2026-12"); // 00:00 in Manila
  assert.equal(monthKey(new Date("2026-12-31T16:00:00Z")), "2027-01");
});

test("a poke batch is a whole number from 1 to 50; the SQL enforces the same cap", async () => {
  const { parseBatch, MAX_BATCH } = await import("./poke");
  assert.equal(parseBatch("1"), 1);
  assert.equal(parseBatch(" 50 "), 50);
  for (const bad of ["0", "51", "-1", "1.5", "abc", "", "1e2", "999"]) assert.equal(parseBatch(bad), null, bad);
  const sql = read("supabase/migrations/20261127_pokes.sql");
  assert.match(sql, new RegExp(`n > ${MAX_BATCH}`));
  assert.match(sql, /Asia\/Manila/);
  assert.doesNotMatch(sql, /for (insert|update|delete)/i, "no direct write policy: writes go through add_pokes only");
});

/* ------------------------------------------------- pieces added after the side-by-side */

test("the photo stack fans cards evenly either side of the front one, and wraps", async () => {
  const { ringOffset } = await import("@/components/shell/PhotoStack");
  assert.deepEqual([0, 1, 2].map((i) => ringOffset(i, 0, 3)), [0, 1, -1]);
  assert.deepEqual([0, 1, 2].map((i) => ringOffset(i, 1, 3)), [-1, 0, 1]);
  assert.deepEqual([0, 1, 2, 3, 4].map((i) => ringOffset(i, 4, 5)), [1, 2, -2, -1, 0]);
});

test("every gallery screenshot exists, has alt text, and belongs to a live project", async () => {
  const { existsSync } = await import("node:fs");
  const { gallery } = await import("@/content/home/gallery");
  const { projects } = await import("@/content/data/projects");
  for (const [slug, shots] of Object.entries(gallery)) {
    assert.ok(projects.find((p) => p.slug === slug)?.liveUrl, `${slug} is not a live project`);
    for (const s of shots) {
      assert.ok(existsSync(join(process.cwd(), "public", s.src)), `${s.src} is missing`);
      assert.ok(s.alt.length > 10, `${s.src} needs real alt text`);
    }
  }
  assert.equal(gallery["team-ops-suite"], undefined, "CPT Tools is the employer's: no screenshots, ever");
});

test("/links is built from the content files: every link is real, none is duplicated", async () => {
  const { LINKS, linkCount } = await import("@/content/home/links");
  const hrefs = LINKS.flatMap((g) => g.items.map((i) => i.href));
  assert.equal(hrefs.length, linkCount);
  assert.equal(new Set(hrefs).size, hrefs.length);
  for (const h of hrefs) assert.match(h, /^(https:\/\/|mailto:|\/)/);
});

test("no copied cartoon: Jerwin's photo flies into the highlighted row; the banner stars his own apps' mascots", () => {
  assert.ok(!existsSync(join(process.cwd(), "src/components/shell/Mascot.tsx")), "the reference's cartoon was removed at Jerwin's request");
  assert.ok(existsSync(join(process.cwd(), "public/images/jerwin-face.webp")));
  assert.match(read("src/components/shell/Buddy.tsx"), /src="\/images\/jerwin-face\.webp"/);
  const sections = read("src/components/shell/Sections.tsx");
  // Round 2 (ADR 0012): the banner's face became Ottie and Tambi, and Courses is gone.
  assert.equal((sections.match(/<Buddy \/>/g) ?? []).length, 1, "highlighted row only");
  assert.doesNotMatch(read("src/styles/shell.css"), /clk-|\.cl\b/, "the cartoon's CSS is gone too");
});

// The red banner and its copied shader (Mesh.tsx) went with Barato's banner in round 2 (ADR 0012).
test("the copied shader is gone with the red banner", () => {
  assert.ok(!existsSync(join(process.cwd(), "src/components/shell/Mesh.tsx")));
  assert.doesNotMatch(read("src/styles/shell.css"), /\.feature-red|\.mesh\b/);
});

test("the homepage portrait is Jerwin's own photo", () => {
  assert.match(read("src/components/shell/Sections.tsx"), /<DitherPortrait src="\/images\/jerwin-photo\.webp"/);
  assert.ok(existsSync(join(process.cwd(), "public/images/jerwin-photo.webp")));
});

// Round 3 (ADR 0015): the banner became the carousel; the same rule holds for its cards.
test("carousel copy comes from the content files, not wording typed into the component", () => {
  const src = read("src/components/shell/Sections.tsx");
  const carousel = src.slice(src.indexOf("export function ProjectCarousel"), src.indexOf("/* -------------------------------------------------------------- experience"));
  for (const k of ["title: p.title", "text: p.description", "status: projectStatus(p)"]) assert.ok(carousel.includes(k), k);
});

/* ------------------------------------------------------------------ method"));
  assert.match(featured, /\{barato\.title\}[\s\S]*\{barato\.description\}/);
  assert.match(featured, /\{lovewin\.title\}[\s\S]*\{lovewin\.description\}/);
});

/* -------------------------------------- the reference's content pages, as placeholders */

// Services left this rule on 2026-12-01: /services now lists the seven services Jerwin approved
// for the homepage (home.ts `offerings`), checked in services-page.test.ts.
test("every content list starts empty: nothing on these pages is invented", async () => {
  const pages = await import("@/content/home/pages");
  for (const k of ["gear"] as const) {
    assert.deepEqual(pages[k], [], `${k} must stay empty until Jerwin supplies real items`);
  }
});

test("slots are labelled as slots and only render while their list is empty", () => {
  const src = read("src/components/shell/Pages2.tsx");
  for (const label of ["Gear slot"]) {
    assert.ok(src.includes(label), label);
  }
  // Each list renders its real items when it has any, and slots only otherwise (Courses and Reviews went in round 2).
  assert.equal((src.match(/items\.length\s*\?\s*items\.map/g) ?? []).length, 1);
});

test("the inquiry form posts to /api/contact without tripping its honeypot, and fits its limit", () => {
  const src = read("src/components/shell/Inquiry.tsx");
  assert.match(src, /fetch\("\/api\/contact"/);
  assert.match(src, /name="org"/, "the real organisation field must not be named `company`");
  assert.match(src, /company: d\.get\("company"\), \/\/ honeypot/);
  const schema = read("src/lib/validation.ts");
  const serverMax = Number(schema.match(/message:[^\n]*max\((\d+)\)/)![1]);
  const boxMax = Number(src.match(/maxLength=\{(\d+)\}\s*\n\s*placeholder="What it is/)![1]);
  assert.ok(boxMax + 300 <= serverMax, `message box ${boxMax} + details could pass the server's ${serverMax}`);
});

test("the Contact popover's limits fit the server's (combined name ≤ 100, message ≤ 2000)", () => {
  const src = read("src/components/shell/ContactPopover.tsx");
  const names = [...src.matchAll(/maxLength=\{(\d+)\} autoComplete="(given|family)-name"/g)].map((m) => Number(m[1]));
  assert.equal(names.length, 2);
  assert.ok(names[0] + 1 + names[1] <= 100);
  assert.match(src, /<textarea name="message" required minLength=\{10\} maxLength=\{2000\}/);
});

test("the file viewer reads only its listed, committed docs", async () => {
  const { brainFiles } = await import("./brain");
  const files = brainFiles();
  assert.ok(files.length > 10);
  for (const f of files) {
    assert.match(f.path, /^(CLAUDE|AGENTS|CONTEXT|DESIGN|PRODUCT|README)\.md$|^docs\/(adr|agents)\/[\w.-]+\.md$/, f.path);
    assert.doesNotMatch(f.content, /lucerojerwinglen@gmail\.com/, `${f.path} carries the private address`);
  }
});

test("the folder tree puts folders before files, each alphabetical", async () => {
  const { toTree } = await import("@/components/shell/Folder");
  const tree = toTree(["b.md", "docs/z.md", "a.md", "docs/adr/1.md"]);
  assert.deepEqual(tree.map((n) => n.name), ["docs", "a.md", "b.md"]);
  assert.deepEqual(tree[0].children!.map((n) => n.name), ["adr", "z.md"]);
});

test("reading time is words / 200, rounded up, at least one minute", async () => {
  const { readingMinutes } = await import("@/lib/blog");
  assert.equal(readingMinutes(""), 1);
  assert.equal(readingMinutes("word ".repeat(200)), 1);
  assert.equal(readingMinutes("word ".repeat(201)), 2);
});

test("on phones only the homepage has the top bar; inner pages hide the sidebar and lead with Home", () => {
  const side = read("src/components/shell/Sidebar.tsx");
  assert.match(side, /\{pathname === "\/" && \(\s*<div className="mobile-bar">/);
  assert.match(side, /pathname === "\/" \? "" : " sidebar-sub"/);
  assert.match(read("src/styles/shell.css"), /\.sidebar-sub \{\s*display: none;/);
});
