import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { anthropicCerts, carousel, hero, offerings, stackRows } from "@/content/home/home";
import { covers, workProjects } from "@/content/home/gallery";
import { tenure } from "@/lib/home/tenure";
import { projectStatus, publicLiveUrl } from "@/lib/home/status";
import { featuredPost } from "@/lib/blog";
import { logoFor } from "@/lib/logos";
import { contactFormSchema } from "@/lib/validation";

// Round 3 (ADR 0015): the homepage picks from the v1 → v3 preview canvas, plus Services pick B
// (list + one panel, plain descriptions) made on 2026-11-29 after the busier bento was rejected.
const root = process.cwd();
const read = (p: string) => readFileSync(join(root, p), "utf8");
const exists = (p: string) => existsSync(join(root, `public${p}`));
const fn = (src: string, name: string) => new RegExp(`export (?:async )?function ${name}\\b[\\s\\S]*?\\n\\}`).exec(src)?.[0] ?? "";

/* ------------------------------------------------------------------ order */

// Round 5 (ADR 0017) removed the workflow section between the carousel and Experience.
test("homepage order: hero, services, carousel, experience, work, stack, certs, blog, GitHub, let's build it", () => {
  const page = read("src/app/(shell)/page.tsx");
  const order = ["Identity", "Services", "ProjectCarousel", "Experience", "Work", "Stack", "Certifications", "Blog", "GitHubGraph", "LetsBuild", "Footer"];
  const at = order.map((c) => page.indexOf(`<${c} />`));
  at.forEach((i, n) => assert.ok(i > 0, `<${order[n]} /> is missing`));
  assert.deepEqual([...at].sort((a, b) => a - b), at, "sections are out of order");
  for (const gone of ["RightNow", "Featured", "Method", "SayHello", "Workflow"]) assert.ok(!page.includes(`<${gone} />`), `<${gone} /> is still on the page`);
});

/* ------------------------------------------------------------------- hero */

test("hero: 'I’m an', no line under the name, round résumé icon, small 'More about me' pill", () => {
  assert.match(hero.paragraphs[0], /^I’m an \{AI-native/);
  assert.equal("caption" in hero, false, "the Workday caption is gone");
  const id = fn(read("src/components/shell/Sections.tsx"), "Identity");
  assert.doesNotMatch(id, /By day|identity-role/);
  assert.match(id, /className="cv-btn"[\s\S]*?title="Résumé PDF"/);
  assert.match(id, /className="about-pill"[\s\S]*?More about me/);
  assert.match(id, /<DitherPortrait src="\/images\/jerwin-photo\.webp"[^>]*develop/, "the portrait does not develop");
});

// Round 4 (ADR 0016) replaced the dealt deck with plain black buttons; see round-4.test.ts.
test("social links: GitHub, Facebook, Instagram, X (as Jerwin typed it), email", () => {
  assert.deepEqual(site.social, {
    github: "https://github.com/lucerojerwinglen-byte",
    facebook: "https://www.facebook.com/share/1MGgH2BQRo/",
    instagram: "https://www.instagram.com/jerwinthegreat",
    x: "https://x.com/jerwiinthegreat",
  });
});

test("/links lists the new social profiles", async () => {
  const { LINKS } = await import("@/content/home/links");
  const hrefs = LINKS.flatMap((g) => g.items.map((i) => i.href));
  for (const h of Object.values(site.social)) assert.ok(hrefs.includes(h), `${h} missing from /links`);
});

/* --------------------------------------------------------------- services */

test("services: six things I build plus rollout & training, described in general terms", () => {
  assert.deepEqual(
    offerings.map((o) => o.title),
    ["Web & mobile apps", "Business websites", "Internal tools", "Automation & data", "AI workflows", "Promo videos", "Rollout & training"],
  );
  for (const o of offerings) {
    assert.ok(o.body.length > 30, `${o.title} has no description`);
    assert.doesNotMatch(o.body, /Lovewin|Tambi|Barato|CPT|Sagility|transcript|clinic|Dentora/i, `${o.title} names a project or client`);
  }
  // The layout (list + panel) became a carousel in round 4 (ADR 0016); see round-4.test.ts.
});

/* --------------------------------------------------------------- carousel */

test("carousel: Lovewin, Tambi, Barato (building, GitHub only), CPT Tools (internal)", () => {
  assert.deepEqual(carousel, ["lovewin", "tambi", "barato", "team-ops-suite"]);
  const by = (s: string) => projects.find((p) => p.slug === s)!;
  assert.deepEqual(carousel.map((s) => projectStatus(by(s))), ["Live", "Live", "Building", "Internal"]);
  assert.equal(publicLiveUrl(by("barato")), undefined, "Barato's live link shows before launch");
  assert.equal(publicLiveUrl(by("lovewin")), by("lovewin").liveUrl);
  // Round 4 (ADR 0016): Lovewin and Tambi show their logos instead of screenshots (round-4.test.ts).
  for (const f of ["/images/projects/barato-1.jpg", "/images/covers/team-ops-suite.png"]) assert.ok(exists(f), f);
});

test("Barato's unlaunched link is hidden everywhere: the project sheet and /links too", async () => {
  assert.doesNotMatch(read("src/components/shell/CaseStudy.tsx"), /p\.liveUrl/);
  const { LINKS } = await import("@/content/home/links");
  assert.ok(!LINKS.flatMap((g) => g.items.map((i) => i.href)).includes("https://barato.pages.dev"));
});

// Round 4 (ADR 0016) took Ottie and Tambi off the cards (Jerwin didn't like their placement).

// The workflow section (round 3, made still in round 4) was removed in round 5 (ADR 0017).

/* ------------------------------------------------------------- experience */

test("durations are counted from the start month, so they never go stale", () => {
  assert.equal(tenure("2025-08", new Date("2026-11-29T00:00:00Z")), "1 yr 4 mo");
  assert.equal(tenure("2025-12", new Date("2026-11-03T00:00:00Z")), "1 yr");
  assert.equal(tenure("2026-11", new Date("2026-11-29T00:00:00Z")), "1 mo");
  assert.equal(tenure("2026-05", new Date("2026-11-29T00:00:00Z")), "7 mo");
  const sagility = experience.find((e) => e.id === "sagility")!;
  assert.equal(sagility.start, "2025-08");
  assert.match(sagility.period, /^Aug 2025/);
});

// Round 4 (ADR 0016): the sliding rows became a timeline (round-4.test.ts).

/* ------------------------------------------------------------------- work */

test("work: the seven other projects, CPT dashboard featured wide, each with a dither cover", () => {
  assert.equal(workProjects.length, 7);
  assert.equal(workProjects[0].slug, "cpt-excel-to-dashboard");
  for (const p of workProjects) {
    assert.ok(!carousel.includes(p.slug));
    assert.ok(covers[p.slug] && exists(covers[p.slug].src), `${p.slug} has no cover`);
  }
});

/* ------------------------------------------------------------------ stack */

test("stack fans only real brand logos (the round-2 bug showed generic icons)", () => {
  assert.ok(stackRows.length >= 5);
  for (const r of stackRows) {
    assert.ok(r.logos.length >= 2, `${r.category} fans fewer than two logos`);
    for (const n of r.logos) {
      const spec = logoFor(n);
      assert.ok(spec && !("generic" in spec), `${n} in ${r.category} is not a brand logo`);
    }
  }
  assert.match(read("src/styles/shell.css"), /\.fan \{[^}]*top: 50%/, "the fan is not centred on its row");
});

/* --------------------------------------------------------- certifications */

test("certifications: Anthropic group with four real certificate thumbnails", () => {
  assert.equal(anthropicCerts.length, 4);
  for (const c of anthropicCerts) assert.ok(c.thumb && exists(c.thumb), `${c.title} has no thumbnail`);
});

/* ------------------------------------------------------------------- blog */

test("blog: draft stubs never headline the homepage", () => {
  const post = (slug: string, draft: boolean, date: string) => ({ slug, title: slug, date, excerpt: "", tags: [], minutes: 1, draft });
  assert.equal(featuredPost([post("a", true, "2026-08-14"), post("b", true, "2026-08-10")]), undefined);
  assert.equal(featuredPost([post("a", true, "2026-08-14"), post("b", false, "2026-08-10")])?.slug, "b");
});

/* --------------------------------------------------------- let's build it */

test("let's build it: the fields follow the reason, and the server gets them", () => {
  const base = { name: "Ana", email: "ana@example.com", message: "We need a booking system." };
  assert.ok(contactFormSchema.safeParse({ ...base, reason: "hiring", org: "Acme", role: "Systems officer" }).success);
  assert.ok(contactFormSchema.safeParse({ ...base, reason: "project", timeline: "1–3 months" }).success);
  assert.ok(contactFormSchema.safeParse(base).success, "an old client without a reason still works");
  assert.equal(contactFormSchema.safeParse({ ...base, reason: "spam" }).success, false);
  assert.equal(contactFormSchema.safeParse({ ...base, reason: "project", timeline: "yesterday" }).success, false);
  const route = read("src/app/api/contact/route.ts");
  assert.match(route, /reason/);
  assert.match(route, /escapeHtml/, "visitor text goes into the email unescaped");
  const hello = fn(read("src/components/shell/Sections.tsx"), "LetsBuild");
  assert.match(hello, /Got a system that should exist\?/);
  assert.match(hello, /Hiring, building, or still figuring it out, tell me about it\. I reply within a day\./);
});
