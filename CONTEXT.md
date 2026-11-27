# Jerwin Lucero Portfolio

Personal portfolio site for Jerwin Glen A. Lucero (Workday Transactions Analyst at Sagility,
with a Computer Science background). Next.js (App Router) + TypeScript + Tailwind CSS,
deployed on Vercel with auto-deploy on push to `main`. Visual direction lives in
[DESIGN.md](DESIGN.md). The homepage is a portfolio page (ADR 0005); the résumé is a frozen PDF, and `/resume` redirects to it (ADR 0011). `plans/` holds animation tickets for components that ADR 0004 removed.

## Language

**Content layer**:
The typed data files in `src/content/data/` (site, projects, experience, education, skills,
credentials). The single source for every page. (Since ADR 0011 it no longer feeds the PDF.)

**Résumé PDF**:
`public/jerwin-lucero-resume.pdf`: the general CV (ADR 0012), printed by Edge from
`application/source/cv-general.html` (untracked). Nothing in the repo regenerates it (ADR 0011):
reprint and replace the file by hand when the CV changes. No phone number. `/resume` redirects here.

**Presence indicator**:
The live "N reading" count in the sidebar foot, via Supabase Realtime. Hidden if unconfigured.

**Contact form**:
The reply form in "say hello" on the homepage, backed by Resend. Degrades gracefully if keys are missing.

**Typing test**:
Opened with Alt+J on any shell page (`TypingTest.tsx`, snippets in `typing-snippets.ts`).

**Homepage**:
The portfolio page at `/`: the shell plus a short front page (identity with the bio, Right now,
banner, teasers). Not printed.

**Shell**:
The frame of every page except blog posts (ADR 0008): floating sidebar card, one 640px column,
background art, Contact popover, overlays. `src/components/shell/`, `src/styles/shell.css`.
Rendered once by `src/app/(shell)/layout.tsx` (ADR 0012), so a page change swaps only the column.

**Dealt icons**:
A row's logos dealt out of its date into a fanned hand of cards on springs, rebuilt from
jedtan.dev (ADR 0012): `DealList` / `DealRow` in `Deal.tsx`, maths in `src/lib/shell/deal.ts`.
On Experience and Stack. `--spring` is the same spring as a CSS easing.

**Right now**:
The three cards under the identity (Building, Day job, Learning) that replaced the stat counters
(ADR 0012). Edited by hand in `home.ts` (`now`).

**More (sidebar)**:
The fold under the sidebar's five main links (ADR 0012) holding the other pages; it opens by
itself on one of them.

**Dither**:
Ordered 4x4 Bayer dithering at 3px blocks, the shell's one art technique (`src/lib/shell/`).

**Buddy**:
Jerwin's face as a round sticker (`Buddy.tsx`, `public/images/jerwin-face.webp`): flies into the
highlighted project row. The sky banner now has Ottie and Tambi instead (ADR 0012).

**Ottie and Tambi**:
The mascots of Jerwin's two live apps, Lovewin (an otter) and Tambi (a duck with an orange bag).
They share the homepage banner's "special delivery" scene (`MascotDelivery.tsx`, ADR 0012); art
copied from each app's sticker set into `public/images/mascots/`.

**Poke**:
The sidebar button that floats an emoji and adds to a site-wide total per Manila month
(`/api/poke`, Supabase `add_pokes`, 1-50 per call). Without Supabase configured it counts only
the visitor's own pokes and says "Your pokes".

**Mayon**:
The page background behind every shell page (ADR 0009): Mayon at night above a sea of clouds,
drawn on one canvas (`MayonSky.tsx`) by pure maths (`src/lib/shell/mayon.ts`), 8x8 Bayer at 4px
cells. Not the banner's clouds (`clouds.ts`), which stay.

**Home content**:
`src/content/home/home.ts`: section order, hero bio, Right now, banner copy, badges, recommendations, affiliations. Outside the content layer on purpose, so it never changes the PDF
fingerprint. Every badge and Right now card cites evidence; checked by `home.test.ts`.

**Slot**:
A placeholder in one of the reference-layout pages (Services, Gear):
the real component, dashed, reading "… slot · Coming soon". Shown only while that page's list in
`src/content/home/pages.ts` is empty.

**Placeholder**:
A clearly labelled empty slot (e.g. a recommendation card reading "Recommendation slot")
standing in for real content that doesn't exist yet. Never carries a person's name.

**Collabs**:
`/collabs`: an open invitation to build or partner together, with a button that opens Contact
(#26). Not a list of past collaborations.

**Portfolio pages**:
`/projects`, `/experience`, `/certifications` (ADR 0006): the "see more" pages in the homepage
style, so visitors stay on the portfolio. Components in `src/components/home/PortfolioPages.tsx`.

**Logo**:
A brand mark shown in its own colours next to its name (`<Logo name>`), resolved by
`src/lib/logos.ts`. A **wordmark** (e.g. Workday) already spells the name and stands alone.
A **generic** logo is a lucide icon for things that aren't brands (SQL, NLP, AES-GCM).

**Featured cards**:
The three fanned cards in 02 projects (`featured` in `home.ts`): Lovewin, CPT Tools and a
"Next app" placeholder.

**Portrait / cap toggle**:
The hero drawing (`Portrait.tsx`). Two face-aligned drawings (`jerwin-nocap.webp`,
`jerwin-cap.webp`, made by `scripts/hero-cap-images.mjs` from the originals in the git-ignored
`assets-source/`); the cap one wipes in, the plain one wipes out along the same line, so the
hair never shows around the cap.

**Stack explorer / "used in"**:
The homepage stack (`StackExplorer.tsx`): filter buttons plus tags that open a "used in" card
linking to the projects or jobs listed in a skill's `usedIn` (`src/lib/home/used-in.ts`).

**Tools I use** (`toolsIUse` in `home.ts`):
The daily tools (Claude Code, VS Code, Obsidian…) in the scrolling strip and on /experience.
Homepage-only: not in `skills.ts`, so the résumé and PDF don't change.

**Anthropic certificates** (`anthropicCerts` in `home.ts`):
Four Anthropic Education certificates (Skilljar), shown on the homepage and under "AI learning"
on /certifications, each with a verify link and a PDF copy in `public/certificates/`. Website
only: not in `credentials.ts`, so the résumé and PDF don't change.

**Hover system**:
`src/styles/hover.css`, the playful cursor effects on every component (DESIGN.md, Hover). Mouse
only, off for touch and reduced motion.

**CPT Tools**:
The 8-app internal suite (formerly "Team Operations Suite"). Named, but never shown with the
employer's logo, links or screenshots.

**Person data**:
The schema.org Person JSON-LD on the homepage, plus `llms.txt` generated from the content files
(ADR 0007). What search engines and AI tools read about Jerwin. _Avoid_: SEO tags, structured data.

**Accessibility panel**:
The `Aa` button beside the theme switch with Larger text, Reduce motion and Readable font,
remembered per visitor (ADR 0007). Larger text works through `--text-scale`.

**Method**:
The "Ask. Prove. Ship." section, "how I work", right after projects (ADR 0007).

**Project sheet**:
A project's case study at `/projects/<slug>`: a sheet over the page when clicked, a full page
when opened cold (ADR 0007). _Avoid_: modal, project page.

**Flow diagram**:
The GSAP-drawn picture of CPT Tools inside its Project sheet. Public facts only.
