# Jerwin Lucero Portfolio

Personal portfolio site for Jerwin Glen A. Lucero (Workday Transactions Analyst at Sagility,
with a Computer Science background). Next.js (App Router) + TypeScript + Tailwind CSS,
deployed on Vercel with auto-deploy on push to `main`. Decisions live in
[docs/adr/README.md](docs/adr/README.md). The homepage is a portfolio page (ADR 0005); the résumé is a frozen PDF, and `/resume` redirects to it (ADR 0011).

## Language

**Content layer**:
The typed data files in `src/content/data/` (site, projects, experience, education, skills,
credentials). The single source for every page. (Since ADR 0011 it no longer feeds the PDF.)

**Résumé PDF**:
`public/jerwin-lucero-resume.pdf`: the general CV (ADR 0012), printed by Edge from
`application/source/cv-general.html` (untracked). Nothing in the repo regenerates it (ADR 0011):
reprint and replace the file by hand when the CV changes. No phone number. `/resume` redirects here.

**Contact form**:
The reply form in "say hello" on the homepage, backed by Resend. Degrades gracefully if keys are missing.

**Typing test**:
Opened with Alt+J on any shell page (`TypingTest.tsx`, snippets in `typing-snippets.ts`).

**Homepage**:
The portfolio page at `/`: the shell plus a short front page, each section a short version of its
own page (ADR 0016): identity, services, project coverflow, experience, more work, stack,
certifications, GitHub graph, let's build it. Not printed.

**Shell**:
The frame of every page (ADR 0008): floating sidebar card, one 640px column,
background art, Contact popover, overlays. `src/components/shell/`, `src/styles/shell.css`.
Rendered once by `src/app/(shell)/layout.tsx` (ADR 0012), so a page change swaps only the column.

**Dealt icons**:
A row's logos dealt out of its date into a fanned hand of cards on springs, rebuilt from
jedtan.dev (ADR 0012): `DealList` / `DealRow` in `Deal.tsx`, maths in `src/lib/shell/deal.ts`.
Only on /experience's job rows now: the homepage Experience timeline has its own grey stack (ADR 0016)
and Stack no longer deals (ADR 0019). `--spring` is the same spring as a CSS easing.

**Nav groups (sidebar)**:
The sidebar's three labelled groups (ADR 0023): Me (Home, About me, Links), Work (Projects,
Experience, Services), Toolkit (Stack, Certifications, Resources). All nine pages always show;
the old "More" fold (ADR 0012) is gone.

**Dither**:
Ordered 4x4 Bayer dithering at 3px blocks, the shell's one art technique (`src/lib/shell/`).

**Buddy**:
Jerwin's face as a round sticker (`Buddy.tsx`, `public/images/jerwin-face.webp`).

**Poke**:
The sidebar "Thwip!" button (ADRs 0027, 0040, 0042): a clean pill that turns into the shooter on hover, with squiggles tingling above it. A click bursts eight red ticks from the icon and floats one random thing up (face, Claude, Claude Code, Tambi, Lovewin, web icon or "THWIP!"), with a cute boop and ting, and adds to a site-wide
total per Manila month ("Thwips this month", a per-digit rolling counter with a red +1, ADR 0043; `/api/poke`, Supabase `add_pokes`, 1-50 per call). Without
Supabase configured it counts only the visitor's own thwips and says "Your thwips". Shapes: `web-shape.ts`; drawing: `web-fx.ts`.

**Interface sounds**:
Hover and click sounds (ADR 0028): `sound.ts`, `SoundEvents.tsx`, files in `public/sounds/`. Off until
the first click; a mute button in the sidebar foot; silent for reduced motion.

**Dither studio**:
The browser-only picture-to-dither tool (ADR 0026, moved in ADR 0031): the Studio button in the
sidebar foot opens it as a centred window over a dimmed page (ADR 0043). `DitherStudio.tsx`, `StudioPanel.tsx`.

**Stack plates**:
/stack (ADR 0031): six isometric plates, one per layer (`stack-layers.ts`), drawn by
`StackLayers.tsx`. A name on two layers counts once.

**Scroll reveal**:
Below-the-fold rows, cards and pictures appear once as they scroll into view (ADR 0029,
`ScrollReveal.tsx`, `data-rv` attributes, CSS under `html.rv`).

**Mayon**:
The page background behind every shell page (ADR 0037, amends 0009): a still Mayon (low, wide, blunt top,
clouds around it) painted once on a canvas (`MayonSky.tsx`) by pure maths (`src/lib/shell/cone.ts`) at 3px
cells, plus the drifting clouds from `clouds.ts` and stars in dark mode. Never animated per frame.

**Home content**:
`src/content/home/home.ts`: hero bio, services (`offerings`), carousel, stack logos, job facts, certificates, recommendations, affiliations. Outside the content layer on purpose, so it never changes the PDF
fingerprint. Every badge cites evidence; checked by `home.test.ts`.

**Placeholder**:
A clearly labelled empty slot (e.g. a recommendation card reading "Recommendation slot")
standing in for real content that doesn't exist yet. Never carries a person's name.

**Portfolio pages**:
`/projects`, `/experience`, `/stack`, `/certifications`, `/services`, `/links`, `/resources`
(ADR 0006, 0018-0026): the "see more" pages in the homepage style, so visitors stay on the
portfolio. Removed: /blog (0020), /gear and /collabs (0021); their old links redirect.

**Logo**:
A brand mark shown in its own colours next to its name (`<Logo name>`), resolved by
`src/lib/logos.ts`. A **wordmark** (e.g. Workday) already spells the name and stands alone.
A **generic** logo is a lucide icon for things that aren't brands (SQL, NLP, AES-GCM).

**Stack**:
No longer a homepage section. The tools live on /stack as plain animated chip rows (ADR 0024;
the pick-a-tool panel of ADR 0019 is gone), not on /experience. The old filter-and-tag explorer
(`StackExplorer.tsx`) went with the re-skin (ADR 0008).

**Dithered art** (`scripts/make-art.mjs`, ADR 0024-0026):
Pictures drawn with the site's Bayer step and committed as PNGs: Barato's cover, the About icons,
the Links tiles and the Resources channel letters (`public/images/art/`). Black-on-clear files carry
the `.art` class (dark mode flips them); covers follow the existing light-on-dark rule.

**Tools I use** (`toolsIUse` in `home.ts`):
The daily tools (Claude Code, VS Code, Obsidian…): a group on /stack and on /resources, by name.
Website-only: not in `skills.ts`, so the résumé and PDF don't change.

**Resources guides** (`guides.ts`, ADR 0026):
The $0/month guide, the rollout checklist and the informative channels on /resources. His own
skills and setup files (ADR 0022) are no longer listed there.

**Anthropic certificates** (`anthropicCerts` in `home.ts`):
Four Anthropic Education certificates (Skilljar), shown on the homepage and as the Anthropic
group on /certifications, each with a verify link and a PDF copy in `public/certificates/`. Website
only: not in `credentials.ts`, so the résumé and PDF don't change.

**Certification count** (`certTotal` in `home.ts`, ADR 0019):
Every certificate, exam and seminar (8): the one number the sidebar, homepage and
/certifications show.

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
