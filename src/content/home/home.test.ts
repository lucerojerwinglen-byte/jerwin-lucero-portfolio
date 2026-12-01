import { test } from "node:test";
import assert from "node:assert/strict";
import { projects } from "@/content/data/projects";
import { education } from "@/content/data/education";
import { credentials } from "@/content/data/credentials";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { affiliations, badges, featured, issuerLogo, issuerLogos, jobFacts, numberSections, recommendations } from "./home";
import { experience } from "@/content/data/experience";

// ADR 0005 + PRODUCT.md: every claim on the homepage is checkable, nothing is invented.

test("sections are numbered 01, 02, … in order, skipping hidden ones", () => {
  const shown = numberSections([
    { id: "a", title: "a" },
    { id: "b", title: "b", hidden: true },
    { id: "c", title: "c" },
  ]);
  assert.deepEqual(
    shown.map((s) => [s.n, s.id]),
    [
      ["01", "a"],
      ["02", "c"],
    ],
  );
});

// Round 4 (ADR 0016) dropped round 3's figure chips; every timeline stop is a real job with a
// real logo file or a drawn icon, never a letter placeholder.
test("every Experience stop names a real job and shows a logo file or a drawn icon", () => {
  for (const job of experience) {
    const facts = jobFacts[job.id];
    assert.ok(facts, `${job.id} has no timeline stop`);
    assert.ok(facts.icon || (facts.logo && existsSync(join(process.cwd(), "public", facts.logo))), `${job.id} has no logo or icon`);
    assert.ok(job.start || facts.label, `${job.id} shows neither a duration nor a label`);
  }
});

test("every badge points at a real entry in the content layer", () => {
  const corpus = JSON.stringify({ projects, education, credentials });
  for (const b of badges) assert.ok(corpus.includes(b.evidence), `badge "${b.title}" has no evidence: ${b.evidence}`);
});

test("recommendations are real (name, role, source) or clearly labelled placeholders", () => {
  assert.ok(recommendations.length > 0);
  for (const r of recommendations) {
    if (r.kind === "placeholder") {
      assert.match(r.quote, /placeholder|slot|on request/i);
      assert.equal("name" in r, false, "a placeholder must not carry a person's name");
    } else {
      assert.ok(r.name && r.role && r.source.startsWith("https://"), `recommendation by ${r.name} lacks a source`);
    }
  }
});

test("affiliations, if any, each have a source link", () => {
  for (const a of affiliations) assert.ok(a.source.startsWith("https://"), `${a.name} has no source`);
});

// ── ADR 0006 ──

test("homepage cards are Lovewin, CPT Tools and a next-app placeholder; Barato is not a card", () => {
  assert.deepEqual(
    featured.map((c) => (c.kind === "project" ? c.slug : c.kind)),
    ["lovewin", "team-ops-suite", "placeholder"],
  );
  assert.ok(projects.some((p) => p.slug === "barato"), "Barato must stay in the content layer (résumé, /projects)");
});

test("CPT Tools is named and never carries an employer logo", () => {
  const cpt = projects.find((p) => p.slug === "team-ops-suite");
  assert.equal(cpt?.title, "CPT Tools");
  const card = featured.find((c) => c.kind === "project" && c.slug === "team-ops-suite");
  assert.ok(card && card.kind === "project" && "generic" in card.icon, "CPT Tools must use a generic icon");
});

test("every credential issuer has a logo file, or uses initials on purpose (null)", () => {
  for (const c of credentials) {
    assert.ok(c.issuer in issuerLogos, `${c.issuer} has no entry in issuerLogos`);
    const file = issuerLogos[c.issuer];
    if (file) assert.ok(existsSync(join(process.cwd(), "public", file)), `${file} is missing`);
  }
});

test("an issuer missing from issuerLogos fails loudly", () => {
  assert.throws(() => issuerLogo("Unknown Issuer"), /issuerLogos has no entry for "Unknown Issuer"/);
  assert.equal(issuerLogo("UNC"), null);
});
