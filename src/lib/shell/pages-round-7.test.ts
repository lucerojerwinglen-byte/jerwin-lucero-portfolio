import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { offerings } from "@/content/home/home";
import { channels } from "@/content/home/guides";
import { stackLayers, stackTotal } from "@/content/home/stack-layers";

// Round 4, 2026-12-02 (ADR 0031): Jerwin picked every item from clickable previews.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const has = (p: string) => existsSync(join(root, p));

test("socials under the photo: a glass capsule with one sliding highlight, small icons, a named caption", () => {
  const cap = read("src/components/shell/SocialCapsule.tsx");
  assert.match(cap, /className="soc-hi"/);
  assert.match(cap, /translateX\(\$\{\(at \?\? 0\) \* 38\}px\)/);
  assert.match(cap, /onFocus=/, "the highlight does not follow the keyboard");
  const css = read("src/styles/shell.css");
  assert.match(css, /\.soc-btn svg \{[^}]*width: 16px/);
  assert.match(css, /\.soc-hi \{[^}]*transition: transform/);
});

test("What I can build: seven new dithered pictures, one per service", () => {
  assert.equal(offerings.length, 7);
  for (const k of ["app", "web", "tool", "data", "ai", "video", "team"]) assert.ok(has(`public/images/art/svc-${k}.png`), k);
  assert.ok(has("scripts/make-service-art.mjs"), "the script that draws them");
});

test("About: headline (the profile), then photos, then Ask. Prove. Ship., then path, then facts", () => {
  const src = read("src/app/(shell)/about/page.tsx");
  const order = ["about-headline", "<PhotoStack", 'id="method"', 'id="path"', 'id="facts"'].map((m) => src.indexOf(m, src.indexOf("export default")));
  assert.ok(order.every((n) => n > 0), "a section is missing");
  assert.deepEqual([...order].sort((a, b) => a - b), order, "sections are out of order");
});

test("/projects: no filter; every card has its category", () => {
  const sections = read("src/components/shell/Sections.tsx");
  for (const c of ["App", "Internal", "Open source", "Research", "School"]) assert.match(sections, new RegExp(`category: "${c}"`), c);
});

test("/stack: six plates, every tool once on its own plate; AI holds Claude, ChatGPT and Gemini", () => {
  assert.equal(stackLayers.length, 6);
  const ai = stackLayers.find((l) => l.id === "ai")!.items;
  for (const n of ["Claude", "ChatGPT", "Gemini"]) assert.ok(ai.includes(n), n);
  const tools = stackLayers.find((l) => l.id === "tools")!.items;
  assert.ok(!tools.includes("ChatGPT") && !tools.includes("Gemini"), "listed twice");
  assert.equal(stackTotal, new Set(stackLayers.flatMap((l) => l.items)).size);
  assert.match(read("src/components/shell/Sidebar.tsx"), /stackCount = stackTotal/, "the sidebar count disagrees with the page");
});

test("/resources: tools first and moving; channels use their own photos; the Dither studio left", () => {
  const page = read("src/app/(shell)/resources/page.tsx");
  assert.ok(page.indexOf("res-tools") < page.indexOf("res-channels") && !page.includes("res-guides"));
  assert.doesNotMatch(page, /DitherStudio/);
  for (const c of channels) assert.ok(has(`public${c.photo}`), c.name);
  const css = read("src/styles/shell.css");
  assert.match(css, /\.belt-row \{[^}]*animation:/);
  assert.match(css, /:root\[data-motion="reduce"\] \.belt-row/);
});

test("sidebar foot: four labelled tools in one quiet row (ADR 0041), Studio opens the Dither studio as a pop-up", () => {
  const side = read("src/components/shell/Sidebar.tsx");
  assert.match(side, /className="foot-grid"/);
  assert.match(read("src/styles/shell.css"), /\.foot-grid \{[^}]*repeat\(4, 1fr\)/, "one row of four");
  assert.match(read("src/styles/shell.css"), /\.foot-tool \{[^}]*flex-direction: column/, "icon over a small label");
  assert.match(side, /<StudioPanel \/>/);
  assert.match(side, /className="foot-meta"/);
  const studio = read("src/components/shell/StudioPanel.tsx");
  assert.match(studio, /<DitherStudio \/>/);
  assert.match(studio, /aria-expanded=\{open\}/);
  assert.match(studio, /useDismiss/, "Escape and an outside press must close it");
  assert.match(read("src/components/home/DisplayPanel.tsx"), /useDismiss/);
});
