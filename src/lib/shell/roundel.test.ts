import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { projects } from "@/content/data/projects";
import { skills } from "@/content/data/skills";
import { experience } from "@/content/data/experience";
import { carousel } from "@/content/home/home";
import { carouselShots, thumbOf } from "@/content/home/gallery";
import { LINKS } from "@/content/home/links";
import { projectStatus, publicLiveUrl } from "@/lib/home/status";
import { requireLogo } from "@/lib/logos";

// Roundel (2026-12-05): the Windows radial Alt+Tab. Wording approved by Jerwin; numbers from the repo
// (241 tests, docs/performance.md). 2026-12-09 (ADR 0045): the repo went private for a Microsoft Store
// release, so the card keeps no public link and says "Coming soon to the Microsoft Store" as plain text.
const pub = (p: string) => existsSync(join(process.cwd(), "public", p));
const roundel = () => projects.find((p) => p.slug === "roundel");

test("Roundel is a selected project with no public links, marked coming soon to the Microsoft Store", () => {
  const p = roundel();
  assert.ok(p, "no roundel project");
  assert.equal(p.section, "selected");
  assert.equal(
    p.description,
    "Replaces the Windows Alt+Tab switcher with a game-style radial wheel: hover, Tab or scroll to an app, release Alt to switch; 241 tests, 0.01% CPU when idle.",
  );
  assert.equal(p.repoUrl, undefined);
  assert.equal(p.liveUrl, undefined);
  assert.equal(p.comingSoon, "Coming soon to the Microsoft Store");
  assert.equal(projectStatus(p), "Coming soon");
  assert.equal(publicLiveUrl(p), undefined);
  for (const t of ["C#", ".NET 8", "WPF"]) assert.ok(p.tags.includes(t), `missing tag ${t}`);
});

test("Roundel is the 5th carousel card, showing its app icon", () => {
  assert.equal(carousel[4], "roundel");
  const shot = carouselShots.roundel;
  assert.ok(shot?.logo, "carousel shot is not the app icon");
  assert.ok(pub(shot.src), `${shot.src} missing`);
  assert.equal(thumbOf("roundel").icon, true);
});

test("Roundel has no tile on /links, and no github.com/…/roundel link exists anywhere on the site", () => {
  assert.equal(LINKS.flatMap((g) => g.items).filter((i) => i.label === "Roundel").length, 0);
  const url = /github\.com\/lucerojerwinglen-byte\/roundel/i;
  for (const i of LINKS.flatMap((g) => g.items)) assert.doesNotMatch(i.href, url);
  for (const p of projects) assert.doesNotMatch(JSON.stringify(p), url, `${p.slug} links to the private repo`);
  const walk = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? walk(join(dir, e.name)) : /\.(tsx?|css|json|md)$/.test(e.name) && !/\.test\.ts$/.test(e.name) ? [join(dir, e.name)] : [],
    );
  for (const f of walk(join(process.cwd(), "src"))) assert.doesNotMatch(readFileSync(f, "utf8"), url, `${f} names the private repo`);
});

test("C#, .NET and WPF are on the stack with logos, used in Roundel", () => {
  const all = skills.flatMap((g) => g.items);
  for (const name of ["C#", ".NET", "WPF"]) {
    const s = all.find((i) => i.name === name);
    assert.ok(s, `${name} not in skills`);
    assert.ok(s.usedIn?.includes("roundel"), `${name} not used in roundel`);
    assert.doesNotThrow(() => requireLogo(name));
  }
});

test("the independent role carries the approved Roundel bullet", () => {
  const ind = experience.find((e) => e.id === "independent")!;
  assert.ok(
    ind.bullets?.includes(
      "Roundel: a Windows desktop app in C# / .NET 8 (WPF, Win32 interop) that replaces Alt+Tab with a radial app switcher; 241 automated tests, a measured 4 ms switch and 0.01% idle CPU, shipped as a self-contained installer built by CI.",
    ),
  );
  assert.ok(ind.stack?.includes("C#"));
});
