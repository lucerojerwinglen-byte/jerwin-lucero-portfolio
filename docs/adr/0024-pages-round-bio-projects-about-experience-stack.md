# 0024 — Pages round: general bio, project art, About, Experience, Stack

Status: active (amends 0008, 0012, 0015, 0019)

Jerwin picked every item below from a clickable preview on 2026-12-02.

## Decision

- **Bio.** General-purpose, AI still in it: "I’m a software engineer who loves turning ideas into
  apps people actually use…" (option A). The typed title is "software engineer" (was "AI-native
  full-stack developer"); the AI tools stay as a stacked-logo pill, labelled "AI". The role line
  under his name on /about is "Software Engineer · Web · Data · AI" (`site.role`). Person data and
  the site tagline follow. (Amends 0012 and 0015, which fixed the old wording.)
- **More work (homepage).** The kind-of-work label moves off the art into the card text (it was
  overlapping the drawings); descriptions clamp to three lines so tags line up.
- **/projects.** Rows only. Every row has a picture: the real app icon on its brand colour for
  Lovewin and Tambi, otherwise the project's dithered cover. Barato's cover is new
  (`scripts/make-art.mjs`). Hover: the row slides, the picture springs, an arrow slides in.
- **/about.** "What I do" is replaced by his method, **Ask. Prove. Ship.**, then a timeline and
  facts. The draft "Roots" line was cut (he did not confirm it).
- **/experience.** The Stack and Education sections are gone (they have their own pages). Each
  job shows three bullets, the rest behind "Show N more".
- **/stack.** Back to plain chip rows. The pick-a-tool "where I used it" panel of ADR 0019 is
  removed; chips rise in, spring on hover and press on click. (Reverses 0019's panel.)
- **Content.** Tambi is listed on App Builders PH too (project text, Experience, homepage badge).

## Why

He wants a general-purpose first impression, clean pages, and motion that feels alive without
adding controls to explain.

## Cost

`usedIn` in `skills.ts` and its check are now unused by any page. Left in place; remove when the
case studies stop needing it.
