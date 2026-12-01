# 0016 — Round 4: a short homepage, still sections, the Sagility logo on Experience

**Status:** active, amended by 0017 (built 2026-11-29 on branch `round-3-homepage`) · **Date:** 2026-11-29 · amends 0015 (services, carousel mascots, workflow, experience, socials) and 0006 (employer logo) · decided by Jerwin from a private clickable preview (https://claude.ai/artifact/7TkdAJRFscvYsJqbfkPf9s)

## Context

Jerwin checked the round-3 build on the dev server. The hero's photo sat lower than his name and
the socials floated beside the bio; the services list + panel, the self-playing workflow, the
sliding experience rows and the mascots on the project cards "weren't giving". His main point:
every section has its own page, so the homepage should be a compact version of each, "no long
scrolling feeling".

## Decision

- **Hero:** the photo lines up with the name; the socials sit under the photo as plain black round
  buttons (names on hover or focus). The bio stays as it is (a longer "in the trenches" rewrite was
  offered and declined as too long).
- **Services:** the pixel cards (same family as the Work covers) in one swipeable row with arrows
  and a "2–3 of 7" count. It moves only when asked. The covers are drawn in the browser
  (`PixelArt.tsx`) in the current ink, so they follow the theme.
- **Projects:** the round-3 fanned carousel stays; Ottie and Tambi are off the cards; Lovewin and
  Tambi show their own app icons on their brand colour instead of screenshots.
- **How I build with Claude Code:** pick A "Pipeline", six stops with their commands and one short
  line each. Nothing plays by itself.
- **Experience:** pick A "Timeline". Each stop is the employer's own logo (Sagility, Bicol
  University) or a drawn `</>` icon for his own web work, never a letter. One key point per job;
  the rest is on /experience. Each job's brand logos rest as a grey stack and deal out in colour
  with names on hover, like the Stack section (a plain wrapping row on phones).
- **Let's build it:** every social shows with its name, no hover.
- **Sagility's logo** may now appear, in exactly one place: beside his job on the Experience
  timeline (his call, 2026-11-29, after being reminded of ADR 0006's trademark rule). Still never
  on CPT Tools. `logos.test.ts` enforces both halves.
- More work, Stack and Certifications stay as built in round 3 (his call).

Rejected in the preview: services as a big-type list or icon cards; projects as a 2×2 grid,
case-study rows, spotlight, compact list or tabs; the workflow as a terminal or numbered cards;
experience as cover cards or résumé rows.

## Consequences

- The homepage no longer has anything that animates on its own except the one-time photo develop.
- Removed: `SocialDeck`, `ServicesPanel`, the client `Workflow` stepper and `ExperienceList`,
  with their CSS. `jobFacts` now holds a logo or icon per job instead of figure chips.
- Owed: Jerwin's reference screenshot for the project logo covers (the build uses the app icon
  centred on the brand colour until then).
