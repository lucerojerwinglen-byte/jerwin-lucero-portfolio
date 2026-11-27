// Dev helper: the reference and this site, same viewport and scheme, full page.
// Usage: npx tsx scripts/compare.ts <ourBase> <outDir> <width> [path] [refPath]
import { join } from "node:path";
import { chromium } from "playwright-core";

const [ours, outDir, w, path = "/", refPath = path, scheme = "light"] = process.argv.slice(2);
const width = Number(w ?? 1440);
const tag = (path.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home") + (scheme === "dark" ? "-dark" : "");

async function main() {
  const browser = await chromium.launch({ channel: "msedge" });
  for (const [name, url] of [["ref", "https://www.marwieang.com" + refPath], ["ours", ours + path]] as const) {
    const ctx = await browser.newContext({
      viewport: { width, height: width < 600 ? 844 : 900 },
      colorScheme: scheme as "light" | "dark",
      deviceScaleFactor: 1,
    });
    await ctx.addInitScript(() => localStorage.setItem("home-tour-seen", "1"));
    const page = await ctx.newPage();
    await page.goto(url, { waitUntil: "load" });
    await page.waitForTimeout(4500);
    // Scroll through once so lazy content and scroll-triggered pieces render, then back to the top.
    await page.evaluate(async () => {
      for (let y = 0; y < document.body.scrollHeight; y += 600) {
        scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
      scrollTo(0, 0);
    });
    await page.waitForTimeout(800);
    await page.screenshot({ path: join(outDir, `${name}-${tag}-${width}.png`), fullPage: true });
    console.log(name, tag, width);
    await ctx.close();
  }
  await browser.close();
}
main();
