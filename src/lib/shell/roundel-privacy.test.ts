import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// /roundel/privacy (2026-12-10): the Microsoft Store needs a public privacy-policy address, and the
// Roundel repo is private, so the policy text is copied in as content. Plain page, no contact email.
const root = process.cwd();
const pagePath = join(root, "src/app/(shell)/roundel/privacy/page.tsx");
const contentPath = join(root, "src/content/data/roundel-privacy.ts");

test("the page /roundel/privacy exists and renders the policy content", () => {
  assert.ok(existsSync(pagePath), "no /roundel/privacy page");
  assert.match(readFileSync(pagePath, "utf8"), /roundelPrivacy/);
});

test("the policy says Roundel does not collect personal information, and shows no email address", () => {
  assert.ok(existsSync(contentPath), "no policy content");
  const text = readFileSync(contentPath, "utf8");
  assert.match(text, /does not collect personal information/);
  assert.doesNotMatch(text, /[\w.+-]+@[\w-]+\.[\w.]+/);
});
