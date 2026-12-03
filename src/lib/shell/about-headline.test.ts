import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/content/data/site";

// 2026-12-03: Jerwin asked for this exact line at the top of /about, as a big headline above his name.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("About opens with the headline and goes straight to the photos: no name, role or bio lines under it", () => {
  assert.equal(site.headline, "Software engineer who builds web and mobile apps with generative AI.");
  const src = read("src/app/(shell)/about/page.tsx");
  assert.ok(src.indexOf("site.headline") > 0, "the About page does not show site.headline");
  assert.doesNotMatch(src, /site\.shortName|site\.role|hero\.paragraphs|identity-name|identity-role/, "the removed intro is back");
  assert.ok(src.indexOf("site.headline") < src.indexOf("<PhotoStack"), "the headline must come before the photos");
  assert.match(read("src/styles/shell.css"), /\.about-headline \{/);
});

test("headline: 'Software engineer', 'web' and 'mobile apps' are icon pills; the AI logo tiles come before 'generative' in the italic serif, then plain 'AI'", () => {
  const src = read("src/app/(shell)/about/page.tsx");
  for (const phrase of ["Software engineer", "web", "mobile apps", "generative"]) assert.match(src, new RegExp(`"${phrase}"`), phrase);
  for (const [phrase, icon] of [["Software engineer", "Code2"], ["web", "Globe"], ["mobile apps", "Smartphone"]]) assert.match(src, new RegExp(`"${phrase}": ${icon}[,\\s]`), `${phrase} has no ${icon} icon`);
  assert.match(src, /pill word/);
  assert.match(src, /<AiStack names=\{\[[^\]]*"Claude"[^\]]*"ChatGPT"[^\]]*"Gemini"[^\]]*\]\} \/>/, "no AI logo tiles");
  assert.match(src, /className="serif"/, "'generative' is not in the italic serif");
  assert.ok(src.indexOf("<AiStack") < src.indexOf('className="serif"'), "the logo tiles go before 'generative'");
  const px = /\.about-headline \{[^}]*font-size: calc\((\d+)px/.exec(read("src/styles/shell.css"))?.[1];
  assert.ok(Number(px) <= 22, `headline is ${px}px`);
});
