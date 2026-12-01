// One-off: screenshot the live projects for their row thumbnails and case-study galleries.
// Re-run if a live site changes. Writes public/images/projects/<slug>-<n>.jpg.
import { mkdirSync } from "node:fs";
import { chromium } from "playwright-core";
import sharp from "sharp";
import { projects } from "../src/content/data/projects";

const OUT = "public/images/projects";

async function main() {
  mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ channel: "msedge" });
  for (const p of projects.filter((x) => x.liveUrl)) {
    const shots: [string, { width: number; height: number }][] = [
      ["1", { width: 1280, height: 800 }],
      ["2", { width: 390, height: 844 }],
    ];
    for (const [n, viewport] of shots) {
      const page = await browser.newPage({ viewport, colorScheme: "light" });
      await page.goto(p.liveUrl!, { waitUntil: "networkidle", timeout: 45_000 });
      await page.waitForTimeout(1500);
      const png = await page.screenshot();
      await sharp(png).jpeg({ quality: 82, mozjpeg: true }).toFile(`${OUT}/${p.slug}-${n}.jpg`);
      console.log(`${p.slug}-${n}.jpg`);
      await page.close();
    }
  }
  await browser.close();
}
main();
