import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/content/data/site";

// 2026-12-03: Jerwin asked for this exact line at the top of /about, as a big headline above his name.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("About opens with the headline, above the name", () => {
  assert.equal(site.headline, "Software engineer who builds web and mobile apps with generative AI.");
  const src = read("src/app/(shell)/about/page.tsx");
  const headline = src.indexOf("{site.headline}");
  assert.ok(headline > 0, "the About page does not show site.headline");
  assert.ok(headline < src.indexOf("{site.shortName}"), "the headline must come before the name");
  assert.match(read("src/styles/shell.css"), /\.about-headline \{/);
});
