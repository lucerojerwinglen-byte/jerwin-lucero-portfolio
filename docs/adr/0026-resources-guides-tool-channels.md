# 0026 — Resources: guides, a dither tool, tools and channels

Status: active (amends 0008; replaces 0022)

## Decision

/resources has five groups, from Jerwin's own picks on 2026-12-02:

1. **Ship an app for $0/month**: a short guide (hosting, database, CI, checks).
2. **Rollout checklist for an internal tool**: five steps.
3. **Dither studio**: a browser-only tool; pick a picture, get it dithered, save the PNG.
4. **Tools I use**: the daily tools, by name.
5. **Informative channels**: Matt Pocock, Nate Herk (both YouTube) and App Builders PH
   (appbuildersph.com), each with a dithered letter tile.

"Skills I use" and "My setup" are off the page. Content lives in `src/content/home/guides.ts`.

## Why

He found the skills and setup files the wrong fit for the page and chose content that helps
visitors directly.

## Cost

The files from 0022 (`public/resources/`, `scripts/copy-resources.ts`, `resources.ts`, `brain.ts`,
`Folder.tsx`) are no longer used by the page, but are still served. A test still guards them for
privacy. Delete them in a follow-up if he does not want them public.
