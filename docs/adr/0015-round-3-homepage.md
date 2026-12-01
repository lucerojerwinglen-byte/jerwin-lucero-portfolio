# 0015 — Round 3: the homepage gets services, a self-playing workflow and living mascots

**Status:** active, amended by 0016 (built 2026-11-29 on branch `round-3-homepage`) · **Date:** 2026-11-29 · amends 0012 (Right now, banner, hero caption) and 0007 (Method) · decided by Jerwin from three rounds of a private clickable preview (v1 → v2 → v3), not sketches

## Context

The round-2 homepage read like a CV pasted on a page: a hand-kept "Right now" that goes stale, a
banner that duplicated "Selected work", a text-only Stack whose dealt cards showed generic icons
and landed half a row low, empty project thumbnails, and two "Draft" blog stubs. Jerwin is
applying for digital-systems roles while employed, so the page should prove systems work without
announcing a job hunt.

## Decision

Top to bottom (preview artboards named in brackets, on the round-3 canvas):

- **Hero** [V3Hero2]: the dithered portrait develops into the photo; no line under the name (the
  "By day: Workday…" caption goes); résumé is one round icon beside the name; "More about me" is a
  small pill; socials (GitHub, Facebook, Instagram, X, email) are a small deck that deals out on
  hover. Bio wording fixed to "I'm an AI-native…".
- **Services replace "Right now"**: a numbered list of seven services with one picture panel
  beside it (pick B). Nothing moves until you point at, tap or arrow to a row; only the panel's
  small picture plays. Descriptions are general: no project, client or employer names (his call),
  the proof lives in the sections below. *Changed at build time, 2026-11-29:* the combined
  "rolling headline over a bento of live demos" was previewed first and rejected as "too many
  elements moving, not user friendly"; of three calmer previews (still bento, list + panel,
  headline + cards) he picked the list + panel.
- **Project carousel replaces the "Live now" banner**: Lovewin, Tambi, Barato (Building, no live
  link until launch), CPT Tools (internal). Ottie and Tambi act on their own card by swapping
  existing sticker poses on springs: no new animation tool.
- **"How I work" becomes the AI-native workflow** [V3Flow1]: a stepper that plays by itself
  (grill → spec → tickets → test first → review → ship) with real counts and a small credit to
  Matt Pocock's skills (MIT).
- **Experience** [V2Exp1] sliding-highlight rows with computed durations; **Work** [V2Work1] the
  seven other projects with dither covers (real screenshots where an app exists), Selected and More
  work merged; **Stack** [V2Stack1] real logos, fan centred on the hovered row; **Certifications**
  [V2Cert1] grouped by issuer with real certificate thumbnails; **Blog** [V2Blog1] one real post,
  stubs off the homepage; GitHub graph stays; **Let's build it** [V3Hello1] smart form whose fields
  change per reason, "Got a system that should exist?", soft hiring signal only.

Rejected: a ship log (needs constant updating), an explicit "open to work" badge, a 3D lanyard
hero (four new packages), the cursor spotlight on services (competes with the headline).

## Consequences

- Nothing on the homepage needs hand-updating to stay true: durations and counts are computed.
- `site.ts` gains Facebook, Instagram and X; LinkedIn later.
- Owed before launch: real screenshots for Pet Flap and the CPT dashboard (made-up sample file),
  one real blog post written with Jerwin.

Build notes (2026-11-29):

- Barato carries `building: true`; `publicLiveUrl()` hides its live link everywhere (carousel,
  project sheet, /links) until launch, and `projectStatus()` badges it "Building".
- Blog stubs carry `draft: true`; the homepage Blog section shows only a non-draft post, so it is
  absent until the real post exists. /blog still lists the drafts.
- The bottom socials are the same deck as the hero (his pick over the canvas's dock).
- "References available on request." moved from the old Say hello text to the form's Hiring tab,
  since the approved wording dropped it.
- The contact email now escapes everything a visitor types and says why they wrote in the subject.
- Pixel-art covers are light-on-dark files; in day mode CSS inverts them to ink on paper.
