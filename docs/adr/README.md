# ADR index

Read this first, then open only the ADRs that touch the area you're working in. One line
per ADR: number, gist, status. Statuses: **active**; **amended by NNNN** (still holds,
read both); **RETIRED by NNNN** (the feature it decided is gone); **SUPERSEDED by NNNN**
(replaced — read the newer one instead). When you add an ADR, add its line here.

- [0001](0001-fit-check-runs-in-the-browser.md) — Fit check matches job posts with an in-browser keyword matcher, no AI model — **RETIRED by 0004**
- [0002](0002-bento-overview-and-highlighter-palette.md) — Bento overview, profile rail, Highlighter (light) / Night Audit (dark) palettes — **SUPERSEDED by 0004**
- [0003](0003-one-accent-paper-and-graphite.md) — One accent (yellow highlighter) on Paper (light) / Graphite (dark); no tinted tiles — **SUPERSEDED by 0004**
- [0004](0004-the-site-is-the-resume.md) — The site is the résumé: one A4 document for screen and print, PDF generated from the page and test-guarded — **RETIRED by 0011** (the page and PDF pipeline are gone; the PDF is a frozen file)
- [0005](0005-portfolio-homepage-resume-moves-to-its-own-page.md) — Homepage follows a sidebar + numbered-sections portfolio layout, neutrals only; résumé and PDF move to /resume; placeholders never fabricate — **amended by 0006, 0007, 0008, 0011** (/resume retired by 0011)
- [0006](0006-software-engineer-hero-brand-logos-portfolio-pages.md) — Homepage says software engineer (Workday as caption); logos keep brand colours everywhere; CPT Tools named; "see more" stays on new portfolio pages — **amended by 0008, 0016** (amends 0005; 0016 allows the Sagility logo on the Experience timeline only)
- [0007](0007-rea-features-from-brewedops.md) — Eight features from the BrewedOps study: Person data + llms.txt, Ask pill, Accessibility panel, Method, FAQ, project sheets, CPT Tools flow diagram (GSAP), recommendations hidden — **amended by 0008, 0010, 0015** (amends 0005; Ask pill and FAQ removed by 0010)
- [0008](0008-mar-wie-ang-baseline-shell.md) — Every page but /resume uses the Mar Wie Ang shell: floating sidebar, hairline rows, dither art and motion; exact greys (an accepted AA exception), Poke global via Supabase — **active, amended by 0009, 0010, 0013** (amends 0005, 0006, 0007)
- [0009](0009-mayon-sea-of-clouds-background.md) — Background is Mayon at night above a sea of clouds (dithered canvas, his home province), replacing the reference clouds; daylight band keeps text contrast — **active** (amends 0008)
- [0010](0010-round-1-trim.md) — Round 1: plain page loads (dissolve only on theme switch); Tour, Ask, FAQ, Webinars, Shop removed; Consulting → Services, Writing → Blog; Collabs pitch; no time zone — **active, amended by 0012, 0014** (amends 0007, 0008; the page-motion part reversed by 0012)
- [0011](0011-retire-the-resume-page.md) — /resume page and the PDF pipeline deleted; the PDF stays frozen at Rev. 7 and /resume redirects to it (307); résumé updates are now manual — **active, amended by 0012** (retires 0004, amends 0005; the PDF is now the general CV)
- [0012](0012-round-2.md) — Round 2: shell in one shared layout (dissolve on first load, rise-in per page, as the reference); /courses gone; dealt icons from jedtan.dev; AI-native full-stack bio; sidebar Main + More; Right now; Ottie + Tambi banner; general CV content and PDF; new email — **active, amended by 0014, 0015** (amends 0008, 0010, 0011)
- [0013](0013-poke-writes-are-server-only.md) — Poke: only the server adds pokes (secret key), 200 per visitor per hour in the database, hashed IPs kept ~2 hours; the button shows the true total — **active** (amends 0008)
- [0014](0014-cleanup-blog-posts-in-the-shell-and-a-fixed-link-preview.md) — Cleanup: blog posts inside the shell (`.post-prose`), link preview = fixed Mayon-at-night PNG from scripts/og-image.ts, /consulting 308 → /services, /shop stays 404 — **active** (amends 0010, 0012)
- [0015](0015-round-3-homepage.md) — Round 3 homepage: services (list + one panel) replace Right now, project carousel + acting mascots, self-playing AI-native workflow (credit Matt Pocock), round résumé icon + social deck, smart contact form — **active, amended by 0016, 0017** (amends 0007, 0012)
- [0016](0016-round-4-short-homepage.md) — Round 4: a short homepage; services as a pixel-card carousel, no mascots, still workflow pipeline, experience timeline with dealt logos, black social buttons; Sagility logo allowed on Experience only — **active, amended by 0017** (amends 0006, 0015)
- [0017](0017-round-5-no-workflow-drifting-services-coverflow.md) — Round 5: "How I build with Claude Code" removed; services drift slowly and swipe (no arrows), projects as coverflow, socials spotlight on hover — **active** (amends 0015, 0016)
- [0018](0018-services-page-lists-the-homepage-services.md) — /services lists the homepage's seven services as pixel cards, then the inquiry form; no prices, no extras ("just minimal") — **active** (amends 0008)
