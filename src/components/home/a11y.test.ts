import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Review fixes for #5. These read the source because the behaviour lives in CSS and in
// browser-only components that node:test can't render. Each guards one bug the review found.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("focus rings survive `all: unset`: shell.css has an !important focus-visible rule for the shell and overlays", () => {
  assert.match(
    read("src/styles/shell.css"),
    /\.shell-page :focus-visible,\s*\.overlay :focus-visible\s*\{[^}]*outline:[^;]*!important/,
  );
});

test("no component touches the global localStorage directly (it throws when storage is blocked)", () => {
  for (const f of [
    "src/components/home/Overlays.tsx",
    "src/components/home/Buttons.tsx",
    "src/components/shell/Poke.tsx",
    "src/components/shell/Sidebar.tsx",
  ]) {
    assert.doesNotMatch(read(f), /\(localStorage\)|localStorage\./, `${f} reads localStorage directly`);
  }
});

test("typing-test overlay scrolling respects reduced motion", () => {
  assert.doesNotMatch(read("src/components/home/Overlays.tsx"), /behavior: "smooth"/, "smooth scroll ignores prefers-reduced-motion");
});
