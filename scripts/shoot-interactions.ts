// Dev helper: screenshot the interactive states of the shell (popover, sheet, palette, phone drawer).
// Usage: npx tsx scripts/shoot-interactions.ts <baseUrl> <outDir>
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium, type Page } from "playwright-core";

const [base, outDir] = process.argv.slice(2);
mkdirSync(outDir, { recursive: true });

async function main() {
  const browser = await chromium.launch({ channel: "msedge" });
  const open = async (width: number, scheme: "light" | "dark" = "light"): Promise<Page> => {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme });
    await ctx.addInitScript(() => localStorage.setItem("home-tour-seen", "1"));
    const page = await ctx.newPage();
    await page.goto(base + "/", { waitUntil: "networkidle" });
    await page.waitForTimeout(2200);
    return page;
  };
  const shot = (page: Page, name: string) => page.screenshot({ path: join(outDir, name) }).then(() => console.log(name));

  // Contact popover, anchored beside the sidebar's button.
  let p = await open(1440);
  await p.getByRole("button", { name: "Contact" }).first().click();
  await p.waitForTimeout(450);
  await shot(p, "contact-popover.png");

  // Ask palette.
  await p.keyboard.press("Escape");
  await p.keyboard.press("Alt+k");
  await p.keyboard.type("lovewin");
  await p.waitForTimeout(350);
  await shot(p, "ask-palette.png");

  // Project sheet over the homepage.
  await p.keyboard.press("Escape");
  await p.locator('#projects a[href="/projects/team-ops-suite"]').click();
  await p.getByRole("dialog").waitFor();
  await p.waitForTimeout(1200);
  await shot(p, "project-sheet.png");

  // The live-apps popover under its stat.
  p = await open(1440);
  await p.getByRole("button", { name: /live apps/ }).click();
  await p.waitForTimeout(450);
  await shot(p, "reach-popover.png");

  // Gallery inside the Lovewin case study.
  await p.goto(base + "/projects/lovewin", { waitUntil: "networkidle" });
  await p.waitForTimeout(2200);
  await shot(p, "case-gallery.png");

  // About: the photo stack, then one click on.
  await p.goto(base + "/about", { waitUntil: "networkidle" });
  await p.waitForTimeout(2200);
  await shot(p, "about.png");
  await p.locator(".photo-card").first().click({ force: true });
  await p.waitForTimeout(900);
  await shot(p, "about-next.png");

  for (const route of ["/stack", "/links"]) {
    await p.goto(base + route, { waitUntil: "networkidle" });
    await p.waitForTimeout(2200);
    await shot(p, `${route.slice(1)}.png`);
  }

  // Accessibility panel.
  p = await open(1440, "dark");
  await p.getByRole("button", { name: "Accessibility" }).click();
  await p.waitForTimeout(300);
  await shot(p, "a11y-panel-dark.png");

  // Phone: top bar, then the drawer.
  p = await open(390);
  await shot(p, "phone.png");
  await p.getByRole("button", { name: "Open menu" }).click();
  await p.waitForTimeout(400);
  await shot(p, "phone-drawer.png");

  await browser.close();
}

main();
