import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { projects } from "@/content/data/projects";
import { skills } from "@/content/data/skills";
import { experience } from "@/content/data/experience";
import { carousel } from "@/content/home/home";
import { carouselShots, thumbOf } from "@/content/home/gallery";
import { LINKS } from "@/content/home/links";
import { projectStatus, publicLiveUrl } from "@/lib/home/status";
import { requireLogo } from "@/lib/logos";

// Roundel (2026-12-05): the Windows radial Alt+Tab, public at github.com/lucerojerwinglen-byte/roundel
// with release v1.0.0. Wording approved by Jerwin; numbers from the repo (241 tests, docs/performance.md).
const pub = (p: string) => existsSync(join(process.cwd(), "public", p));
const REPO = "https://github.com/lucerojerwinglen-byte/roundel";
const roundel = () => projects.find((p) => p.slug === "roundel");

test("Roundel is a selected, live project linking its release and public repo", () => {
  const p = roundel();
  assert.ok(p, "no roundel project");
  assert.equal(p.section, "selected");
  assert.equal(
    p.description,
    "Replaces the Windows Alt+Tab switcher with a game-style radial wheel: hover, Tab or scroll to an app, release Alt to switch; 241 tests, 0.01% CPU when idle.",
  );
  assert.equal(p.repoUrl, REPO);
  assert.equal(p.liveUrl, `${REPO}/releases/tag/v1.0.0`);
  assert.equal(projectStatus(p), "Live");
  assert.equal(publicLiveUrl(p), p.liveUrl);
  for (const t of ["C#", ".NET 8", "WPF"]) assert.ok(p.tags.includes(t), `missing tag ${t}`);
});

test("Roundel is the 5th carousel card, showing its app icon", () => {
  assert.equal(carousel[4], "roundel");
  const shot = carouselShots.roundel;
  assert.ok(shot?.logo, "carousel shot is not the app icon");
  assert.ok(pub(shot.src), `${shot.src} missing`);
  assert.equal(thumbOf("roundel").icon, true);
});

test("Roundel appears on /links under Live apps and Code, with a dithered cover", () => {
  const items = LINKS.flatMap((g) => g.items).filter((i) => i.label === "Roundel");
  assert.equal(items.length, 2);
  for (const i of items) assert.ok(pub(i.art), `${i.art} missing`);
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
