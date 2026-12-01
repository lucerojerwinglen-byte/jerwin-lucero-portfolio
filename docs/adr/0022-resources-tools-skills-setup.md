# 0022 — Resources: his tools, his own skills, his setup files

**Status:** active (built 2026-12-01 on branch `round-3-homepage`) · **Date:** 2026-12-01 · amends 0008 (Resources page) · decided by Jerwin from a private draft (https://claude.ai/artifact/EdLt2gYsSZsX62B9A3kymG), modeled on marwieang.com/resources

## Context

/resources listed the same 13 tools now on /stack, plus the site's project-brain viewer.
Jerwin asked for a page in the spirit of Mar Wie Ang's resources page (tools, skills to
download, the setup behind the work), filled from his vault.

## Decision

Lede: "Tools, skills and files I use to build." (his wording). Three groups:
- **Tools I use:** every tool in `toolsIUse`, by name and logo only. The draft gave each a line
  from the vault; he chose names only.
- **Skills I use:** his nine own Claude Code skills as `.md` downloads, plus a credit link to
  Matt Pocock's skills (MIT), which he uses.
- **My setup:** his playbook files (senior loop, kickoff prompts, handoff note), each opened in
  the site's file viewer, plus this site's project brain.
- No closing card (his call) and no "Informative channels" group (the vault lists none).

The files are copied from the vault by `scripts/copy-resources.ts <vault>`, which swaps private
details (his name, email, vault path, an internal repo name) for neutral words.

## Consequences

- Re-run the script after editing a skill or playbook file in the vault.
- `src/lib/shell/resources-page.test.ts` fails if a private detail reaches `public/resources/`.
