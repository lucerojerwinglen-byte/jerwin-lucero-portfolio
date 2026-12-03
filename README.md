# Jerwin Lucero — Portfolio

Personal portfolio for Jerwin Glen Lucero, a software engineer who builds web and mobile apps with
generative AI. Live at [jerwinlucero.vercel.app](https://jerwinlucero.vercel.app).

Built with Next.js (App Router), TypeScript and Tailwind CSS, hosted on Vercel.

## What is on the site

- **Pages:** Home, About, Services, Projects (with a case study per project), Experience, Links, Stack,
  Certifications and Resources, in a floating-sidebar shell with light and dark themes.
- **Background:** a still pixel-art Mayon volcano, drifting dithered clouds and, in dark mode, a few stars.
  Painted once on a canvas, so it costs almost nothing while you scroll (ADR 0037).
- **Poke:** a small global counter backed by Supabase; only the server can add to it.
- **Contact form:** sends through Resend and degrades gracefully when it is not configured.
- **Content** lives in typed files under `src/content/`, so the pages, the sitemap and `llms.txt` all read
  the same facts.
- The résumé is a frozen PDF at `public/jerwin-lucero-resume.pdf`.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in the Resend / Supabase / GitHub keys you want live
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm test` | Unit tests (`node:test` via `tsx`, files `src/**/*.test.ts`) |
| `npm run test:browser` | Real-browser checks with Playwright |
| `npm run audit` | `npm audit` for production dependencies |

## How the project is organised

- `src/app/` routes, `src/components/shell/` the shell and page pieces, `src/lib/shell/` pure logic and the
  checks that guard it.
- `docs/adr/README.md` is the decision log: read it first to learn why something is the way it is.
  `CONTEXT.md` is the glossary.
- `supabase/` holds the Poke database migrations and tests.

## Deployment

Vercel, connected to this repo: every push to `main` deploys. See `.env.example` for the environment
variables. The Supabase secret key is server-only and must never be prefixed `NEXT_PUBLIC_`.
