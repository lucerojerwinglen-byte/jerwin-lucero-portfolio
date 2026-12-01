import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { toolsIUse } from "@/content/home/home";
import { ownSkills, setupFiles } from "@/content/home/resources";

// /resources, 2026-12-01 (ADR 0022): Jerwin's pick, all four groups of the draft modeled on
// marwieang.com/resources (https://claude.ai/artifact/EdLt2gYsSZsX62B9A3kymG): tools with what
// each is for, his own Claude Code skills to download, his setup files, and an "ask me" card.
// His calls on the draft: tools by name only, and no closing card.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const page = () => read("src/app/(shell)/resources/page.tsx");

test("three groups in order: tools, skills, setup; no closing card", () => {
  const src = page();
  const at = (s: string) => src.indexOf(s);
  for (const s of ["Tools I use", "Skills I use", "My setup"]) assert.ok(at(s) > 0, s);
  assert.ok(at("Tools I use") < at("Skills I use") && at("Skills I use") < at("My setup"));
  assert.doesNotMatch(src, /popoverTarget="contact"|res-ask/);
});

test("every tool on the list shows, by name only", () => {
  assert.ok(toolsIUse.length > 0);
  assert.match(page(), /toolsIUse\.map/);
  assert.doesNotMatch(page(), /toolNotes/);
});

test("every own skill and setup file is published, and the page links to it", () => {
  for (const s of ownSkills) assert.ok(existsSync(join(root, "public/resources/skills", `${s.name}.md`)), s.name);
  for (const f of setupFiles) assert.ok(existsSync(join(root, "public/resources/setup", f.file)), f.file);
  assert.match(page(), /\/resources\/skills\/\$\{s\.name\}\.md/);
  assert.match(page(), /download/);
  assert.match(page(), /https:\/\/github\.com\/mattpocock\/skills/, "the borrowed skills are not credited");
});

test("nothing private is in the published files: no paths, names, email or internal repo names", () => {
  const dir = join(root, "public/resources");
  const files = ["skills", "setup"].flatMap((d) => readdirSync(join(dir, d)).map((f) => join(dir, d, f)));
  assert.ok(files.length >= 12, `only ${files.length} files`);
  for (const f of files) {
    const text = readFileSync(f, "utf8");
    assert.doesNotMatch(text, /[A-Za-z]:[\\/]|Jerwin|Lucero|gmail|lucerojerwinglen|cpt-hold-tracker|Sagility|Dentora|secondbrain/i, f);
  }
});
