# 0019 — /stack shows where each tool was used; /certifications groups by issuer; one count

**Status:** active (built 2026-12-01 on branch `round-3-homepage`) · **Date:** 2026-12-01 · amends 0008 (Stack and Certifications pages) · decided by Jerwin from a private clickable preview (https://claude.ai/artifact/XxrE1inAFhULtfaPMp6Rto)

## Context

Both pages were plain lists: /stack two long columns of 44 rows, /certifications text rows with
no images or logos, while their homepage sections (ADR 0015) are richer. His rule: each homepage
section is a short version of its page. The certification count also disagreed: the sidebar said
5 (certifications only), the homepage "06" (the cards it shows), the page listed 8.

## Decision

- **/stack: pick C "Where I used it".** One row per group, every tool as a logo chip. A tool that
  shows up in his projects or jobs (`usedIn` in skills.ts, accurate but unused until now) is a
  button with a dot; picking it lists those places under its row, linking to the case study or to
  Experience. Tools with nowhere to point stay plain chips, so no filler line is needed.
- **The "Spoken" group is removed** (his call), from skills.ts itself, so it also leaves the Stack
  list on /about. The stack now counts 42.
- **/certifications: pick A "Issuer groups".** The homepage section at full length: the Anthropic
  certificates fan out when pointed at, each listed with verify and pdf links; the exam and the
  seminars get their own cards with the issuer's logo, or an award icon when there is none (never a
  letter), and a Certification / Seminar tag.
- **One count:** `certTotal` (every certificate, exam and seminar, 8) in the sidebar, the
  homepage heading and the page.

Rejected in the preview: Stack as chip rows without usage or as logo tiles; Certifications as a
certificate wall or a timeline.

## Consequences

- Logos are rendered on the server and handed to the small client component, so the icon
  library is never shipped to the browser.
- Removed: `CertificationsList`, `CredentialRows`, `CredentialRow` (nothing else used them).
- Checked by `src/lib/shell/stack-certs-pages.test.ts`; the older "AI learning" check in
  anthropic-certs.test.ts now checks the Anthropic group instead.
