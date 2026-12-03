# 0038 — Lighter inner-page headers; About's headline dressed like the home bio

Status: active (amends 0036)

## Decision

- Every page except Home: the "← Home" link is hidden on desktop (the sidebar is beside the page). On phones it stays,
  because inner pages have no sidebar there. Other back links ("All projects") stay.
- Page titles are smaller (26px, 22px on phones). Inner pages start 56px from the top (was 104px) with 56px between
  sections (was 88px). Home is unchanged.
- /about: the name, role and bio lines under the headline are removed; the page goes headline, then photos.
  The headline (22px) shows "Software engineer", "web" and "mobile apps" as icon pills, the AI logo tiles
  (Claude, ChatGPT, Gemini, the home hero's `AiStack`), then "generative" in the italic serif and plain "AI".
  The words still come from `site.headline`.

## Why

Jerwin asked for it on 2026-12-03 (screenshots from bryllim.com and his own home bio): quieter titles, content
higher up, and the About opener matching the home bio's look.

## Cost

Phones keep one extra link line on inner pages. The About page no longer repeats his name and bio (the home page
has them).
