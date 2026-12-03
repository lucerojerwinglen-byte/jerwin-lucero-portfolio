# 0036. /about opens with a headline above the name

Date: 2026-12-03. Status: active. Amends 0024 and 0031 (the order of the /about profile block).

## Decision
/about starts with one big line, "Software engineer who builds web and mobile apps with generative AI."
(Jerwin's exact words), above his name and role line. The text lives in `site.headline`
(`src/content/data/site.ts`); the style is `.about-headline` (28px, weight 500). `about-headline.test.ts`
pins the wording and that it comes before the name.

## Why
Jerwin asked for the line "on top" of About me and chose, from two placements, a headline above the name
over a lead sentence under it.

## Cost
The gap between the "About me" title and the profile block, unchanged, now sits above the headline and
looks large; tightening it is an open follow-up.
