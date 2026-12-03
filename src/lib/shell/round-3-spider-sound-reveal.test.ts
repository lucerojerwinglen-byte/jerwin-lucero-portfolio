import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Round 3, 2026-12-02 (ADR 0027-0029): Jerwin picked each item from a clickable preview.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const has = (p: string) => existsSync(join(root, p));

/* ------------------------------------------------------------------- small changes */

test("home: the 'What I can build for you' heading links to /services", () => {
  const rail = read("src/components/shell/ServicesRolodex.tsx");
  assert.match(rail, /What I can build for you[\s\S]{0,400}href="\/services"/);
});

test("sidebar: Services moved into Me and Links into Work, three items each", () => {
  const src = read("src/components/shell/Sidebar.tsx");
  const groups = /const GROUPS: Group\[\] = \[([\s\S]*?)\n\];/.exec(src)?.[1] ?? "";
  const byGroup = groups.split(/title: "/).slice(1).map((g) => ({
    title: g.slice(0, g.indexOf('"')),
    labels: [...g.matchAll(/label: "([^"]+)"/g)].map((m) => m[1]),
  }));
  assert.deepEqual(byGroup, [
    { title: "Me", labels: ["Home", "About me", "Services"] },
    { title: "Work", labels: ["Projects", "Experience", "Links"] },
    { title: "Toolkit", labels: ["Stack", "Certifications", "Resources"] },
  ]);
});

test("the 'reading' tracker is gone: no presence hook, no Supabase Realtime, no glossary term", () => {
  const sidebar = read("src/components/shell/Sidebar.tsx");
  assert.doesNotMatch(sidebar, /usePresence|reading<|\{viewers\}/);
  assert.ok(!has("src/components/web/usePresence.ts"), "usePresence.ts is still there");
  assert.doesNotMatch(read("CONTEXT.md"), /\*\*Presence indicator\*\*/);
  assert.doesNotMatch(read("README.md"), /presence indicator|people viewing/i);
});

/* ------------------------------------------------------------------------- sounds */

test("sounds: the minimal pack for the interface, the arcade pack for the poke, small files only", () => {
  for (const c of ["hover", "press", "toggle-on", "toggle-off", "open", "close", "success", "error"]) {
    assert.ok(has(`public/sounds/ui/${c}.mp3`), `ui/${c}.mp3`);
  }
  for (const c of ["hover", "thwip", "drop"]) assert.ok(has(`public/sounds/poke/${c}.mp3`), `poke/${c}.mp3`);
  assert.ok(has("public/sounds/LICENSE.txt"), "the CC0 licence and source are recorded");
});

test("sounds: off until the first click, a remembered mute, silent for reduced motion, no dependency", () => {
  const src = read("src/lib/shell/sound.ts");
  assert.match(src, /pointerdown/, "audio is armed by the first click");
  assert.match(src, /safeLocalStorage\(\)/, "the mute choice goes through the safe storage helper");
  assert.match(src, /reducedMotion\(\)|data-motion/, "reduced-motion visitors hear nothing");
  const pkg = JSON.parse(read("package.json")) as { dependencies: Record<string, string> };
  assert.ok(!("howler" in pkg.dependencies) && !("use-sound" in pkg.dependencies), "no sound library");
});

test("sounds: a visible mute button sits in the sidebar foot and says what it does", () => {
  const sidebar = read("src/components/shell/Sidebar.tsx");
  assert.match(sidebar, /aria-label=\{muted \? "Turn sound on" : "Turn sound off"\}/);
  assert.match(sidebar, /aria-pressed=\{!muted\}/);
});

test("sounds: the shell plays hover on links and buttons, press on click", () => {
  const events = read("src/components/shell/SoundEvents.tsx");
  assert.match(events, /pointerenter/);
  assert.match(events, /play\("ui", "hover"/);
  assert.match(events, /addEventListener\("click"/);
  assert.match(events, /pressCue/); // which cue: "press" unless the thing expands or switches
  assert.match(read("src/lib/shell/sound.ts"), /return "press"/);
  assert.match(read("src/components/shell/Shell.tsx"), /<SoundEvents \/>/);
});

/* ------------------------------------------------------------------------- Spider-Man poke */

test("poke: the Spider-Man 'Thwip!' button, from our own dithered art (no Marvel files)", () => {
  const src = read("src/components/shell/Poke.tsx");
  assert.match(src, /Thwips this month/);
  assert.match(src, /Your thwips/);
  assert.match(src, /Thwip!/);
  assert.doesNotMatch(src, /poke-float|CONFETTI|👉/, "the old confetti is gone");
  assert.match(src, /play\("poke", "thwip"/, "the cute boop plays on the click");
  assert.match(src, /play\("poke", "drop"/, "and a little ting as the thing floats up");
  for (const f of ["src/components/shell/Poke.tsx", "src/styles/shell.css"]) {
    assert.doesNotMatch(read(f), /marvel\.com|spiderman\.(png|svg)/i);
  }
});

test("poke: still server-counted (ADR 0013), batched, and honest about local counts", () => {
  const src = read("src/components/shell/Poke.tsx");
  assert.match(src, /fetch\("\/api\/poke"/);
  assert.match(src, /MAX_BATCH/);
  assert.match(src, /shownAfterBatch\(/);
});

test("poke: reduced motion gets no shot, no tingle, and the count still changes", () => {
  const src = read("src/components/shell/Poke.tsx");
  assert.match(src, /reducedMotion\(\)|data-motion/);
  assert.match(src, /pointerType === "touch"/, "no hover tingle on a touch screen");
});

test("poke: red is one variable, used by the Thwip! button, its tingle and its counter only (ADR 0040 amends 0027)", () => {
  const css = read("src/styles/shell.css");
  assert.match(css, /--web: #[0-9a-f]{6};/);
  assert.match(read("src/components/shell/Poke.tsx"), /--web/, "the counter rolls in the web red");
  for (const block of css.split("}").filter((b) => b.includes("var(--web)"))) assert.match(block, /\.poke/);
});

/* ------------------------------------------------------------------- scroll reveal */

test("reveal: IntersectionObserver, no library, animates once, content is visible without JS", () => {
  const src = read("src/components/shell/ScrollReveal.tsx");
  assert.match(src, /new IntersectionObserver/);
  assert.match(src, /unobserve/, "each element animates once");
  assert.match(src, /setAttribute\("data-rv"/);
  assert.match(src, /reducedMotion\(\)|data-motion/);
  const css = read("src/styles/shell.css");
  // Every hiding rule sits under html.rv, which only JS adds, so no-JS visitors see everything.
  assert.match(css, /html\.rv \[data-rv\]:not\(\[data-rv-in\]\) \{\s*opacity: 0/);
  const outside = css.replace(/html\.rv [^{]*\{[^}]*\}/g, "");
  assert.doesNotMatch(outside, /\[data-rv\][^{]*\{[^}]*opacity: 0/, "a hiding rule outside html.rv");
  assert.match(css, /@media \(prefers-reduced-motion: reduce\) \{\s*html\.rv \[data-rv\]/);
  assert.match(read("src/components/shell/Shell.tsx"), /<ScrollReveal \/>/);
});

test("reveal: text rises and fades; pictures dissolve through the Bayer pattern", () => {
  const css = read("src/styles/shell.css");
  assert.match(css, /@keyframes rv-rise/);
  assert.match(css, /@keyframes rv-dissolve/);
  assert.equal([...css.matchAll(/--rv-m\d:\s*url\("data:image\/svg\+xml/g)].length, 3, "three stepped masks");
});

/* ------------------------------------------------------------------- about photos (ADR 0030) */

test("/about: no cartoon drawings; real photos in the fan and the landscape ones in a Moments strip", () => {
  const src = read("src/app/(shell)/about/page.tsx");
  assert.doesNotMatch(src, /jerwin-nocap|jerwin-cap|A drawing of Jerwin/);
  const fan = /const PHOTOS = \[([\s\S]*?)\n\];/.exec(src)?.[1] ?? "";
  assert.equal([...fan.matchAll(/src: "([^"]+)"/g)].length, 6);
  const moments = /const MOMENTS = \[([\s\S]*?)\n\];/.exec(src)?.[1] ?? "";
  assert.equal([...moments.matchAll(/caption: "/g)].length, 2);
  for (const f of ["spidey", "couple", "baguio", "houses", "forest", "nurture", "aideas"]) assert.ok(has(`public/images/about/${f}.webp`), f);
  assert.match(read(".gitignore"), /public\/images\/new-images/, "the large originals stay out of git");
});
