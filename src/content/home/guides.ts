// /resources content (ADR 0026, 2026-12-02): Jerwin's own guides and the channels he learns from.
// Website-only, outside the content layer. The $0 guide and the rollout checklist are drafts he
// has approved as written; correct them here if a free tier changes.

/** "Ship an app for $0/month": what he actually runs on (Barato costs $0/month). */
export const zeroGuide = [
  { label: "Hosting", text: "Cloudflare Workers or Vercel hobby tier" },
  { label: "Database", text: "Supabase free tier, or Cloudflare D1" },
  { label: "CI", text: "GitHub Actions for tests and weekly data jobs" },
  { label: "Checks", text: "Playwright, Vitest and Lighthouse before every release" },
];

/** "Rollout checklist for an internal tool": how he rolled out CPT Tools at Sagility. */
export const rolloutSteps = [
  { title: "Demo it live", text: "Walk the team through it on a call, with their real tasks." },
  { title: "Write one page", text: "A short how-to with screenshots, kept next to the tool." },
  { title: "Name a go-to person", text: "One person who answers questions and takes change requests." },
  { title: "Collect feedback", text: "A form or channel, reviewed weekly." },
  { title: "Log changes", text: "A plain list of what changed and why." },
];

/** Informative channels he follows. `photo` is the channel's own profile picture (public/images/channels/). */
export const channels = [
  { name: "Matt Pocock", note: "TypeScript and AI engineering. I borrow his skills (MIT licence).", href: "https://www.youtube.com/@mattpocockuk", photo: "/images/channels/matt-pocock.webp" },
  { name: "Nate Herk", note: "AI automation and Claude Code tutorials on YouTube.", href: "https://www.youtube.com/@nateherk", photo: "/images/channels/nate-herk.webp" },
  { name: "App Builders PH", note: "Philippine app builders’ community. Lovewin and Tambi are both listed there.", href: "https://www.appbuildersph.com/", photo: "/images/channels/app-builders-ph.webp" },
];
