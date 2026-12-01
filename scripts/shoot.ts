// Dev helper: screenshot pages of the running dev server in both themes.
// Usage: npx tsx scripts/shoot.ts <baseUrl> <outDir> [path ...]
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const [base, outDir, ...paths] = process.argv.slice(2);
const routes = paths.length ? paths : ["/"];
mkdirSync(outDir, { recursive: true });

async function main() {
const browser = await chromium.launch({ channel: "msedge" });

for (const scheme of ["light", "dark"] as const) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    colorScheme: scheme,
    deviceScaleFactor: 1,
  });
  // Skip the first-visit tour and pin the theme, so shots are comparable.
  await ctx.addInitScript((s) => {
    try {
      localStorage.setItem("home-tour-seen", "1");
      localStorage.setItem("theme", s as string);
    } catch {}
  }, scheme);

  for (const route of routes) {
    const page = await ctx.newPage();
    await page.goto(base + route, { waitUntil: "networkidle" });
    await page.waitForTimeout(2500); // let the dither reveal and pixel name finish
    const name = `${route.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "home"}-${scheme}.png`;
    await page.screenshot({ path: join(outDir, name), fullPage: true });
    console.log(name);
    await page.close();
  }
  await ctx.close();
}

await browser.close();
}

main();
