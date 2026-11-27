import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Ticket #15 (ADR 0007): the Accessibility panel's CSS. Source checks: node can't render CSS.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const home = read("src/styles/shell.css");

test("Larger text: every shell font size goes through --text-scale", () => {
  const decls = home.match(/(?:font-size|font):[^;}]*/g) ?? [];
  const sized = decls.filter((d) => /\d+(?:\.\d+)?px/.test(d.replace(/\/\s*\d+(?:\.\d+)?px/, "")));
  const bare = sized.filter((d) => !/calc\(\s*\d+(?:\.\d+)?px \* var\(--text-scale\)\)/.test(d));
  assert.ok(sized.length > 50, `expected the homepage's ~65 sized fonts, found ${sized.length}`);
  assert.deepEqual(bare, [], "font sizes that ignore Larger text");
});

test("Larger text is 1.15×, set on <html>, and 1× by default", () => {
  assert.match(home, /:root\s*\{\s*--text-scale: 1;\s*\}/);
  assert.match(home, /:root\[data-text="large"\]\s*\{\s*--text-scale: 1\.15;\s*\}/);
});

test("Reduce motion does what the OS setting does: no animations, transitions or hover moves", () => {
  assert.match(
    home,
    /:root\[data-motion="reduce"\] :is\(\.shell-page \*, \.overlay, \.panel, \.tour, \.tour-ring\)\s*\{[^}]*animation: none !important;[^}]*transition: none !important;[^}]*translate: none !important;[^}]*rotate: none !important;[^}]*scale: none !important;/,
  );
  // The canvas pieces animate from JS, so CSS can't stop them: they're hidden instead.
  assert.match(
    home,
    /:root\[data-motion="reduce"\] :is\(\.clouds, \.dither-cover, \.click-burst, \.poke-float\)\s*\{\s*display: none;/,
  );
});

test("JS motion (smooth scrolling) also honours the Reduce motion switch", () => {
  assert.match(read("src/lib/home/motion.ts"), /dataset\.motion === "reduce"/);
});

test("Readable font swaps the shell's face for the platform UI font", () => {
  assert.match(home, /:root\[data-font="readable"\] \.shell-page\s*\{\s*font-family: system-ui/);
});

test("the panel sits beside the theme switch and uses real switches", () => {
  const side = read("src/components/shell/Sidebar.tsx");
  assert.match(side, /aria-label="Toggle dark mode"[\s\S]*<DisplayPanel \/>/);
  const panel = read("src/components/home/DisplayPanel.tsx");
  assert.equal((panel.match(/role="switch"/g) ?? []).length, 1, "one switch template, mapped over three settings");
  assert.match(panel, /aria-checked=/);
  for (const label of ["Larger text", "Reduce motion", "Readable font"]) assert.ok(panel.includes(label), label);
  assert.doesNotMatch(panel, /localStorage\./, "goes through safeLocalStorage");
});
