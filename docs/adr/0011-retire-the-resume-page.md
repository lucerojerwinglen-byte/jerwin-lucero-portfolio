# 0011 — Retire the /resume page; the PDF becomes a frozen file

**Status:** active · **Date:** 2026-11-28 · retires 0004 · amends 0005 · decided by Jerwin · ticket #27

## Context

ADR 0004 made the site one A4 résumé that printed itself to PDF; 0005 moved that document to
`/resume` and gave the homepage to the portfolio. With the shell (0008) now carrying every page,
the résumé page was a second design to maintain. Asked whether to remove only its sidebar link or
the whole page, Jerwin chose the whole page, knowing the PDF could then no longer be regenerated.

## Decision

- The `/resume` page, its components (sheet, viewer bar, outline, footnotes, Find, margin notes),
  the PDF generator (`npm run pdf`), the revision lock and the fingerprint are deleted.
- `public/jerwin-lucero-resume.pdf` stays, **frozen at Rev. 7 (2026-11-28)**, the first copy without
  a time zone (0010). The homepage button, footer and llms.txt link to it.
- `/resume` redirects to the PDF so links already shared (a sent CV, a profile) still work. The
  redirect is temporary (307): a permanent 308 is cached by browsers forever and would block the
  page from ever coming back.
- Pieces the rest of the site still uses survive: the typing test, the reply form and the presence
  count (`src/components/web/`), and `document.css`, which still styles blog posts. The blog's date
  helper moved to `src/lib/blog.ts`.
- The site description (`site.tagline`) no longer promises a résumé "readable here"; Jerwin chose
  "Software engineer who builds web and mobile apps with generative AI. By day: Workday
  Transactions Analyst at Sagility."

## Consequences

- **Updating the résumé is now manual.** A change to experience or skills no longer reaches the
  PDF; Jerwin edits his CV elsewhere and replaces the file in `public/` by hand.
- `document.css` still holds the résumé's rules next to the ones blog posts use. Trimming it, or
  moving blog posts into the shell, is a separate ticket.
