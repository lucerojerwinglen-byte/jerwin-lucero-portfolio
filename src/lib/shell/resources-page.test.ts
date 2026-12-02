import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { toolsIUse } from "@/content/home/home";
import { channels, rolloutSteps, zeroGuide } from "@/content/home/guides";

// /resources, 2026-12-02 (ADR 0026, replaces ADR 0022): Jerwin kept the $0 guide, the rollout
// checklist, the Dither studio and Tools I use, dropped "Skills I use" and "My setup", and added
// three informative channels.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const page = () => read("src/app/(shell)/resources/page.tsx");

test("tools first, then the two guides, then channels; the Dither studio and skills are off the page", () => {
  const src = page();
  const at = (s: string) => src.indexOf(s);
  const order = ["Tools I use", "Ship an app for $0/month", "Rollout checklist for an internal tool", "Informative channels"];
  for (const s of order) assert.ok(at(s) > 0, s);
  assert.deepEqual([...order].sort((a, b) => at(a) - at(b)), order);
  assert.doesNotMatch(src, /Skills I use|My setup|ownSkills|setupFiles|brainFiles|<Folder|DitherStudio/);
});

test("every tool on the list shows, by name", () => {
  assert.ok(toolsIUse.length > 0);
  assert.match(page(), /toolsIUse\.map/);
  assert.match(page(), /belt-row/, "the tools are not the moving belt");
});

test("the guides have the content Jerwin approved", () => {
  assert.deepEqual(zeroGuide.map((g) => g.label), ["Hosting", "Database", "CI", "Checks"]);
  assert.equal(rolloutSteps.length, 5);
});

test("channels: Matt Pocock, Nate Herk and App Builders PH, each a real link with the channel own photo, not dithered art", () => {
  assert.deepEqual(channels.map((c) => c.name), ["Matt Pocock", "Nate Herk", "App Builders PH"]);
  for (const c of channels) {
    assert.match(c.href, /^https:\/\//, c.name);
    assert.ok(existsSync(join(root, "public", c.photo)), `${c.name}: photo missing`);
  }
  assert.equal(channels[2].href, "https://www.appbuildersph.com/");
  assert.match(channels[2].note, /Lovewin and Tambi/);
});

test("the Dither studio runs in the browser only: no upload", () => {
  const src = read("src/components/shell/DitherStudio.tsx");
  assert.match(src, /^"use client"/);
  assert.doesNotMatch(src, /fetch\(|FormData|XMLHttpRequest/);
  assert.match(src, /BAYER/);
});

// The published files from ADR 0022 are no longer linked from the page, but they are still served,
// so the privacy check stays until they are deleted.
test("nothing private is in the published files: no paths, names, email or internal repo names", () => {
  const dir = join(root, "public/resources");
  const files = ["skills", "setup"].flatMap((d) => readdirSync(join(dir, d)).map((f) => join(dir, d, f)));
  assert.ok(files.length >= 12, `only ${files.length} files`);
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    assert.doesNotMatch(text, /[A-Za-z]:[\\/]|Jerwin|Lucero|gmail|lucerojerwinglen|cpt-hold-tracker|Sagility|Dentora|secondbrain/i, f);
  }
});
