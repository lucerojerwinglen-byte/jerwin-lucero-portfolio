// Copies Jerwin's own Claude Code skills and setup files from his vault into public/resources/,
// with private details swapped for neutral words (ADR 0022). Run it again after editing a skill:
//   npx tsx scripts/copy-resources.ts <path-to-vault>
// resources-page.test.ts fails if anything private is left in the copies.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ownSkills, setupFiles } from "../src/content/home/resources";

const vault = process.argv[2];
if (!vault) throw new Error("usage: npx tsx scripts/copy-resources.ts <path-to-vault>");

/** Private detail → neutral stand-in. Order matters: the full trailer before the bare name. */
const SCRUB: [RegExp, string][] = [
  [/Co-Authored-By: Jerwin Glen Lucero <[^>]+>/g, "Co-Authored-By: Your Name <you@example.com>"],
  [/[A-Za-z]:[\\/]dev[\\/]secondbrain/g, "<your-vault>"],
  [/lucerojerwinglen-byte\/secondbrain/g, "<you>/<your-vault>"],
  [/\bsecondbrain vault\b/g, "vault"],
  [/\bsecondbrain\b/g, "vault"],
  [/\bJerwin's\b/g, "the owner's"],
  [/\bJerwin\b/g, "the owner"],
  [/\bcpt-hold-tracker's\b/g, "another repo's"],
  [/\bcpt-hold-tracker\b/g, "another repo"],
];
const scrub = (text: string) => SCRUB.reduce((t, [re, to]) => t.replace(re, to), text);

const out = join(process.cwd(), "public/resources");
mkdirSync(join(out, "skills"), { recursive: true });
mkdirSync(join(out, "setup"), { recursive: true });
for (const s of ownSkills) {
  const src = readFileSync(join(vault, "claude-config/skills", s.name, "SKILL.md"), "utf8");
  writeFileSync(join(out, "skills", `${s.name}.md`), scrub(src));
}
for (const f of setupFiles) writeFileSync(join(out, "setup", f.file), scrub(readFileSync(join(vault, "playbook", f.file), "utf8")));
console.log(`copied ${ownSkills.length} skills and ${setupFiles.length} setup files`);
