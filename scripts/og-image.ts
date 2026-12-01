// Builds the link-preview image (src/app/opengraph-image.png, 1200x630): the real Mayon night sky
// from the running site, with Jerwin's photo, name and role on the left. Jerwin's pick A in the
// cleanup. The wording comes from src/content/data/site.ts, so after changing the name or role
// there, start the dev server and rerun this.
// Usage: npx tsx scripts/og-image.ts [baseUrl=http://localhost:3000]
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { site } from "../src/content/data/site";

const base = process.argv[2] ?? "http://localhost:3000";
const out = join(process.cwd(), "src/app");

async function main() {
  const browser = await chromium.launch({ channel: "msedge" });
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 630 }, colorScheme: "dark" });
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("theme", "dark");
    } catch {}
  });
  const page = await ctx.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.addStyleTag({ content: "nextjs-portal{display:none!important}" }); // the dev-mode badge
  await page.waitForTimeout(6000); // let the first-load dissolve finish and the sky settle

  // Keep the sky, hide the page, lay the card over it. Text goes in with textContent.
  await page.evaluate((s) => {
    for (const sel of [".sidebar", ".column"])
      document.querySelectorAll<HTMLElement>(sel).forEach((e) => (e.style.visibility = "hidden"));
    const card = document.createElement("div");
    card.style.cssText =
      "position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;justify-content:center;padding:0 88px;" +
      "font-family:var(--font-sans),system-ui;color:#ececee;" +
      "background:linear-gradient(90deg,rgba(10,10,12,.82) 0%,rgba(10,10,12,.55) 45%,rgba(10,10,12,0) 70%)";
    const photo = document.createElement("img");
    photo.src = "/images/jerwin-face.webp";
    photo.style.cssText = "width:96px;height:96px;border-radius:50%;object-fit:cover;filter:grayscale(1);border:2px solid #2a2a2e";
    const name = document.createElement("div");
    name.textContent = s.name;
    name.style.cssText = "font-size:60px;font-weight:500;letter-spacing:-.02em;margin-top:28px;line-height:1.1";
    const role = document.createElement("div");
    role.style.cssText = "font-size:28px;margin-top:14px";
    const focus = document.createElement("b");
    focus.textContent = s.focus;
    focus.style.fontWeight = "600";
    const title = document.createElement("span");
    title.textContent = ` — ${s.title}`;
    title.style.color = "#8e8e94";
    role.append(focus, title);
    const domain = document.createElement("div");
    domain.textContent = s.domain;
    domain.style.cssText = "font-family:var(--font-geist-mono),monospace;font-size:20px;color:#8e8e94;margin-top:40px";
    card.append(photo, name, role, domain);
    document.body.appendChild(card);
  }, site);
  await page.waitForFunction(() => [...document.images].every((i) => i.complete));
  await page.waitForTimeout(500);

  await page.screenshot({ path: join(out, "opengraph-image.png") });
  writeFileSync(
    join(out, "opengraph-image.alt.txt"),
    `${site.name}, ${site.focus}. ${site.title}. Mayon volcano at night above a sea of clouds.`,
  );
  await browser.close();
  console.log("wrote src/app/opengraph-image.png and opengraph-image.alt.txt");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
