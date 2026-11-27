import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// Round 1 of polish on the shell (#26, ADR 0010): what Jerwin asked to remove, rename or add.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const exists = (p: string) => existsSync(join(root, p));

/** Every source file under `dir`, recursively. */
function files(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const p = `${dir}/${name}`;
    return statSync(join(root, p)).isDirectory() ? files(p) : [p];
  });
}
const source = ["src/app", "src/components", "src/content", "src/lib"]
  .flatMap(files)
  .filter((p) => /\.(tsx?|css|md|mdx|txt)$/.test(p) && !p.endsWith(".test.ts"));

test("page loads have no dissolve cover; only the theme switch dissolves", () => {
  assert.ok(!exists("src/components/shell/PageDither.tsx"), "PageDither still exists");
  assert.doesNotMatch(read("src/components/shell/Shell.tsx"), /PageDither/);
  const css = read("src/styles/shell.css");
  assert.doesNotMatch(css, /dither-cover/);
  assert.doesNotMatch(css, /rise-in/, "the column's staggered rise-in replays on every page change");
  assert.match(read("src/lib/shell/theme.ts"), /startViewTransition/);
});

test("the tour is gone, including its trigger and its markers", () => {
  assert.ok(!exists("src/lib/home/tour.ts"), "tour.ts still exists");
  for (const f of source) assert.doesNotMatch(read(f), /data-tour|TourAgain|"tour"/, f);
});

test("Ask is gone: no palette, no pill, no Alt+K / Ctrl+K, no sidebar item", () => {
  const overlays = read("src/components/home/Overlays.tsx");
  assert.doesNotMatch(overlays, /function Ask|AskPill|k === "k"/);
  assert.doesNotMatch(read("src/components/shell/Sidebar.tsx"), /Alt K|overlay: "ask"/);
  assert.doesNotMatch(read("src/styles/shell.css"), /\.ask-pill/);
  assert.match(overlays, /k === "j"/, "the Alt+J typing test must survive");
});

test("Webinars and Shop are gone; Consulting is now Services at /services", () => {
  for (const p of ["src/app/webinars", "src/app/shop", "src/app/consulting"]) assert.ok(!exists(p), `${p} still exists`);
  assert.ok(exists("src/app/services/page.tsx"));
  const sidebar = read("src/components/shell/Sidebar.tsx");
  assert.match(sidebar, /href: "\/services", label: "Services"/);
  for (const gone of ["/webinars", "/shop", "/consulting", "/resume"]) assert.ok(!sidebar.includes(`"${gone}"`), gone);
  assert.match(read("src/app/services/page.tsx"), /title="Services"/);
});

test("Writing is called Blog everywhere on the shell", () => {
  assert.match(read("src/components/shell/Sidebar.tsx"), /href: "\/blog", label: "Blog"/);
  assert.match(read("src/app/blog/page.tsx"), /title="Blog"/);
  assert.match(read("src/components/shell/Sections.tsx"), /<Head title="Blog"/);
});

test("Collabs is a real page with the approved pitch and a button that opens Contact", () => {
  assert.ok(!exists("src/app/[soon]"), "the coming-soon route should be gone");
  const src = read("src/app/collabs/page.tsx");
  assert.ok(src.includes("Your idea + my keyboard = something fun."));
  assert.ok(src.includes("Want to build, partner or collab? Slide into my inbox and let’s make it happen."));
  assert.match(src, /popoverTarget="contact"[\s\S]*Send me a message/);
});

test("the FAQ is gone from the homepage", () => {
  assert.ok(!exists("src/components/shell/Faq.tsx"), "Faq.tsx still exists");
  assert.doesNotMatch(read("src/app/page.tsx"), /Faq/);
  assert.doesNotMatch(read("src/content/home/home.ts"), /export const faq\b/);
});

test("no visible text names a time zone", () => {
  for (const f of source) assert.doesNotMatch(read(f), /UTC\s?\+\s?8|GMT\s?\+\s?8/, f);
});
