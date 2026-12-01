// Dev helper: compare the computed styles of shared components on the reference and this site.
// Usage: npx tsx scripts/style-diff.ts <ourBase> <path> <refPath> [width]
import { chromium, type Page } from "playwright-core";

const [ours, path = "/", refPath = path, w = "1440"] = process.argv.slice(2);

// Class names both sites use for the same component (ours mirror the reference's).
const SELECTORS = [
  ".sidebar", ".sidebar-panel", ".sidebar-name", ".sidebar-cta", ".nav-label", ".nav-link", ".nav-count",
  ".sidebar-foot", ".foot-btn", ".poke-btn", ".main", ".column", ".avatar", ".identity-name", ".identity-role",
  ".lead", ".back", ".metric-value", ".metric-label", ".label", ".count", ".row", ".row-title", ".row-sub",
  ".row-tag", ".row > .thumb:not([style])", ".more-btn", ".kv", ".bullets", ".collapse-btn", ".graph-day.l1", ".footer", ".page-title",
  ".post-title", ".post-meta", ".card", ".btn",
];
const PROPS = [
  "width", "height", "padding", "margin", "border-radius", "border", "box-shadow", "font-family", "font-size",
  "font-weight", "line-height", "letter-spacing", "color", "background-color", "gap", "transition", "animation",
];

async function grab(page: Page) {
  return page.evaluate(
    ([sels, props]) => {
      const out: Record<string, Record<string, string>> = {};
      for (const sel of sels as string[]) {
        const el = document.querySelector(sel);
        if (!el) continue;
        const cs = getComputedStyle(el);
        out[sel] = Object.fromEntries((props as string[]).map((p) => [p, cs.getPropertyValue(p)]));
      }
      return out;
    },
    [SELECTORS, PROPS],
  );
}

async function main() {
  const browser = await chromium.launch({ channel: "msedge" });
  const shots: Record<string, Record<string, Record<string, string>>> = {};
  for (const [name, url] of [["ref", "https://www.marwieang.com" + refPath], ["ours", ours + path]] as const) {
    const ctx = await browser.newContext({ viewport: { width: Number(w), height: 900 }, colorScheme: "light" });
    await ctx.addInitScript(() => localStorage.setItem("home-tour-seen", "1"));
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(3500);
    shots[name] = await grab(page);
    await ctx.close();
  }
  await browser.close();

  // Content-driven values (text widths, element heights from text) are expected to differ.
  const contentDriven = new Set(["width", "height"]);
  let diffs = 0;
  for (const sel of SELECTORS) {
    const a = shots.ref[sel];
    const b = shots.ours[sel];
    if (!a || !b) {
      console.log(`${sel}: ${!a ? "not on reference page" : "MISSING on ours"}`);
      continue;
    }
    for (const p of PROPS) {
      const norm = (v: string) =>
        v
          .replace(/Figtree Fallback|"Figtree"|Figtree/g, "FIG")
          .replace(/^0px (none|solid) /, "0px ") // a zero-width border looks the same in any style
          .replace(/\s+/g, " ")
          .trim();
      if (norm(a[p]) !== norm(b[p]) && !(contentDriven.has(p) && !["avatar", ".thumb", ".foot-btn", ".sidebar"].some((s) => sel.includes(s)))) {
        diffs++;
        console.log(`${sel} ${p}\n   ref:  ${a[p].slice(0, 160)}\n   ours: ${b[p].slice(0, 160)}`);
      }
    }
  }
  console.log(`\n${diffs} differing values`);
}
main();
