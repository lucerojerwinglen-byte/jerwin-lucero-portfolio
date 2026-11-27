# 0008 — The Mar Wie Ang baseline: floating sidebar, hairline rows, dither art

**Status:** active, background amended by 0009 · **Date:** 2026-11-27 · amends 0005 (look and page flow), 0006 (homepage sections), 0007 (where its features sit) · decided by Jerwin

## Context

On 2026-11-27 Jerwin studied marwieang.com (Mar Wie Ang) and asked for his portfolio to look
*exactly* like it, "all the features, animations, motions, icons, transitions", keeping his own
content. His build order: match that look first as a baseline, then roll improvements on top
(the Mayon / sea-of-clouds background chosen the same day is the first of those, not part of
this baseline).

This reverses the stance of ADRs 0005 and 0007 ("borrow the feature, not the look"). That is
Jerwin's call, made explicitly.

## Decision

Every page except `/resume` is wrapped in one **shell** (`src/components/shell/Shell.tsx`,
`src/styles/shell.css`):

- **Layout:** a floating sidebar card (260px, 26px radius, inset grain panel) with the name,
  a Contact button, grouped nav (Work / Proof / More / Explore, counts only on Projects and
  Certifications), a Poke button, and a foot with GMT+8, theme, accessibility (`Aa`) and GitHub.
  One 640px reading column. Phones: a top bar and the same card as a slide-in drawer.
- **Sidebar:** the reference's three groups: (unlabelled) Consulting, Webinars, Courses, Shop;
  Explore: Links, Writing, Gear, Resources, Collabs; Portfolio: More about me, Projects, Stack,
  Experience, Certifications, Résumé, Ask. Supersedes the Work / Proof / More grouping.
- **Look:** near-monochrome neutrals, Figtree (Newsreader italic for asides), 1px hairline rows,
  10–26px radii, film grain. One sky-blue feature banner is the only colour field.
- **Motion and art**, ported from the reference: page-load pixel dissolve, theme switch as a
  dithered view transition, the name resolving out of pixels, a dithered portrait that holds
  colour for 3s and returns to colour on hover, three parallax tiers of dithered clouds
  (stars in dark mode), a click burst, rows rising in on load, `+N more` teasers with ghosted
  rows, height-animated bullet reveals, a Contact popover anchored to the sidebar.
- **Homepage flow:** identity, three stats ("live apps" opens a popover listing them), two
  banners (red Barato on a live WebGL mesh that stirs on hover; sky Lovewin with Jerwin's face
  as a bobbing sticker), then experience, work (screenshot thumbnails; the Lovewin row is highlighted and his
  face flies into it on load), how I work, stack, certifications, writing, GitHub, FAQ, say
  hello, footer. Full lists stay on `/projects`, `/experience`, `/certifications`, `/blog`.
- **Pages added to match the reference's:** `/about` (photos fanned like cards, click for the
  next), `/stack` (two columns of short scrolling lists that fade at the bottom), `/links`
  (built from the content files). Case studies of live apps get a screenshot carousel
  (`scripts/capture-projects.ts`; never for CPT Tools).

Kept from earlier ADRs, re-skinned: Ask palette and pill, accessibility panel, tour (and "take
the tour again"), project sheets, CPT Tools flow diagram, FAQ, Method, reply form, presence
count, brand logos, Person data.

## Where we deliberately differ from the reference

- **Pages whose content doesn't exist yet.** Consulting (the reference's Services), Courses,
  Webinars, Shop and Gear use the reference's components (animated dithered service cards, a
  working inquiry form, course cards with his face beside them, ratings, event rows, product cards, a
  gear grid that dithers photos and shows colour on hover), but every list in
  `src/content/home/pages.ts` starts empty and shows labelled slots ("Service slot · Coming
  soon"). Nothing is invented; adding a real item replaces its slots. Chosen by Jerwin on
  2026-11-27 over keeping "coming soon". Resources is real: "Tools I use" plus a file viewer
  over this public repo's project brain.

- **Poke is tested in two halves.** The SQL against real Postgres (`supabase/tests/pokes.sql`:
  totals, Manila month, the 1-50 cap, no direct writes; passes with and without Supabase's default
  grants, and re-running the migration is safe). The button in `npm run test:browser` with the
  network faked (label, total, instant count, one batch per pause, "Your pokes" fallback). The
  link between them (Supabase's REST layer) is only exercised once the migration runs in production.
- **Poke, until the database is set up.** The count is site-wide per Manila month, like the
  reference (`/api/poke`, `supabase/migrations/20261127_pokes.sql`). Until that SQL has been run
  on the project's Supabase, the button counts the visitor's own pokes and says "Your pokes":
  a number is only called "this month" when the server returned it.
- **Tokens are scoped** to `html:has(.shell-page)`, never `:root`, because `document.css` shares
  `--ink`, `--muted` and `--faint` and the résumé PDF must not change (ADR 0004).

## Accepted trade-off: contrast

The reference's two lightest text greys (`--faint`, `--subtle`: dates, row tags, counts, nav
labels) measure about 2.7–4.1:1, below WCAG AA's 4.5:1. Offered the choice on 2026-11-27,
Jerwin chose the exact greys over AA. `palette.test.ts` still holds every other text colour to
4.5:1 and pins these two to the reference values, so the exception can't widen unnoticed.
The Accessibility panel's "Larger text" remains for anyone who needs it.

## What was copied, and what was not

Copied: layout measurements, colour values, type scale, easing curves, keyframes and the
dithering / cloud algorithms, re-implemented in this repo's own components. Not copied: the
reference's mascot (its owner's original drawing). A drawn stand-in was tried, then replaced at
Jerwin's request by his own photo (`jerwin-face.webp`, cropped from his 2x2 headshot) with the
same fly-in, lean and float. The red banner's mesh shader is copied verbatim from the
reference at Jerwin's request (2026-11-27), after being told its licence couldn't be confirmed
(it appears to derive from a shader library); if that becomes a problem, a hand-written replacement
that looks the same was built and tried first (never committed), so it can be rewritten quickly. The homepage portrait is Jerwin's own 2x2 photo (`jerwin-photo.webp`),
dithered with colour on hover, as the reference does with its photo. Not copied: any image, logo, font file or text. Mar Wie Ang publishes no licence for the
site; if he objects, this ADR is the list of what to change.

## How equivalence was checked

- Screenshots side by side with the live reference: every page pair at 390, 768 and 1440px,
  light and dark (`scripts/compare.ts`).
- Computed styles of 37 shared components on all 13 page pairs (`scripts/style-diff.ts`): sizes,
  spacing, radii, shadows, fonts, colours, transitions and animations. What still differs is
  content-driven only: name and label lengths, intro sentences the reference has and this site
  doesn't yet, and the stagger delay shifted by the extra "Prefer paper?" block.

## Consequences

- `home.css`, `hover.css` and the old homepage components are gone; their tests were retargeted
  to the shell, keeping each guarantee.
- The "playful" hover system (`--spring` lifts and tilts) is retired: the reference is calmer.
- `/resume` and its PDF pipeline are untouched.
