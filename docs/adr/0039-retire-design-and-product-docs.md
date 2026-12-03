# 0039 — DESIGN.md and PRODUCT.md retired

Status: active

## Decision

`DESIGN.md`, `PRODUCT.md` and the `.impeccable/design.json` sidecar are deleted. `CONTEXT.md` (glossary) and the ADR index
(`docs/adr/README.md`) are the only project-level docs. The /resources file viewer no longer lists them. The contact form's
example address (`.env.example`) is the site's own email (`site.email`).

## Why

Both files described the retired résumé page and a QA career target (Jerwin dropped QA), and the viewer showed them
publicly. Fixing them would have duplicated what the ADRs already say. They stay in git history (last real edit 2026-11-27).

## Cost

Design tools that look for a `DESIGN.md` will find none and need to be told the direction (the ADRs and the live site).
Vercel's `CONTACT_TO_EMAIL` is set in the project's settings, not in the repo, and must be updated there by hand.
