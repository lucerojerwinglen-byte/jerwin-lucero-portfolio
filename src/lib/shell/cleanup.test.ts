import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Cleanup and fixing (after round 2): leftovers the review rounds found.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const exists = (p: string) => existsSync(join(root, p));

/* ------------------------------------------------------------ dead code */

test("used-in.ts is gone: nothing imports it since the homepage Stack lost its 'used in' links", () => {
  assert.ok(!exists("src/lib/home/used-in.ts"), "src/lib/home/used-in.ts still exists");
  assert.doesNotMatch(read("src/content/data/skills.ts"), /powers the homepage Stack/, "skills.ts comment still claims the homepage uses usedIn");
});
