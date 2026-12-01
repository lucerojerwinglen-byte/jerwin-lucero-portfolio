import { skills } from "@/content/data/skills";
import { credentials } from "@/content/data/credentials";
import type { Credential } from "@/types/content";

// Homepage-only content (ADR 0005, 0006). Kept outside src/content/data/, which holds the
// facts about Jerwin; this file holds how the homepage presents them.
// Rule (PRODUCT.md): never fabricate. Every badge and stat cites its evidence; checked by home.test.ts.

export type SectionId =
  | "blog"
  | "projects"
  | "method"
  | "experience"
  | "certifications"
  | "recommendations"
  | "affiliations"
  | "github";

export interface Section {
  id: SectionId;
  title: string;
  /** Hidden sections are skipped and the rest renumber, so there is never a gap. */
  hidden?: boolean;
  more?: { label: string; href: string };
}

/** "certifications" → "Certifications", for nav and search. */
export const sectionLabel = (s: { title: string }) => s.title[0].toUpperCase() + s.title.slice(1);

export function numberSections<T extends { hidden?: boolean }>(sections: T[]): (T & { n: string })[] {
  return sections.filter((s) => !s.hidden).map((s, i) => ({ ...s, n: String(i + 1).padStart(2, "0") }));
}

/**
 * The hero (ADR 0006, shortened 2026-11-05): Jerwin's own words. Round 3 (ADR 0015): "an", and no
 * caption under the name (the "By day: Workday…" line is gone). Markup is parsed by
 * src/lib/home/hero.ts: {typed title}, [logo pill], *highlighted word*, [A+B+C|stacked logos].
 * Checked by hero.test.ts.
 */
export const hero = {
  paragraphs: [
    "I’m an {AI-native full-stack developer} who loves turning *ideas* into [web] & [mobile] apps, and I’m genuinely excited about [Claude+ChatGPT+Gemini|generative AI].",
    "Always *curious*, always *learning*, always *believing* in what’s next.",
  ],
};

/** Badge row under the hero. `evidence` must appear verbatim in the content layer. */
export const badges = [
  { title: "Cum Laude", sub: "BS Computer Science", evidence: "BS Computer Science, Cum Laude" },
  { title: "Civil Service", sub: "Professional level", evidence: "Civil Service Exam, Professional Level" },
  { title: "App Builders PH", sub: "Lovewin · listed", evidence: "Listed on App Builders PH" },
];

export type Recommendation =
  | { kind: "placeholder"; quote: string }
  | { kind: "real"; quote: string; name: string; role: string; source: string };

// Placeholders until real recommendations exist (ADR 0005). Replace one by changing its
// kind to "real" with a name, role and a public source link (e.g. a LinkedIn recommendation).
export const recommendations: Recommendation[] = [
  { kind: "placeholder", quote: "Recommendation slot. References available on request." },
  { kind: "placeholder", quote: "Recommendation slot. References available on request." },
  { kind: "placeholder", quote: "Recommendation slot. References available on request." },
];

export type FeaturedCard =
  | { kind: "project"; slug: string; icon: { file: string } | { generic: "layers" } }
  | { kind: "placeholder"; title: string; text: string };

/**
 * The fanned cards in 02 projects (ADR 0006). Barato is off the cards but stays in the content
 * layer (résumé, /projects). CPT Tools gets a generic icon: its real icon is the employer's mark.
 */
export const featured: FeaturedCard[] = [
  { kind: "project", slug: "lovewin", icon: { file: "/logos/projects/lovewin.png" } },
  { kind: "project", slug: "team-ops-suite", icon: { generic: "layers" } },
  { kind: "placeholder", title: "Next app", text: "Something new is in the works. Check back soon." },
];

/**
 * Anthropic Education certificates (Skilljar), newest first. Website only: the résumé's credentials
 * list and PDF are unchanged. Each has a verify page and a PDF copy in public/certificates/.
 * Facts come from the verify pages (student, course, issuer "Anthropic Education", completion date);
 * they show no hours or skills, so none are listed.
 */
export const anthropicCerts: Credential[] = [
  { title: "Claude Code in Action", code: "xzr59ivru6vt", file: "certificate-xzr59ivru6vt-1779999271.pdf" },
  { title: "Introduction to agent skills", code: "qou948znnok3", file: "certificate-qou948znnok3-1779913978.pdf" },
  { title: "Introduction to subagents", code: "usrq3bdvoc36", file: "certificate-usrq3bdvoc36-1779889053.pdf" },
  { title: "Claude Code 101", code: "ksn8tc85for4", file: "certificate-ksn8tc85for4-1779745324.pdf" },
].map(({ title, code, file }) => ({
  title,
  issuer: "Anthropic",
  date: "May 2026",
  kind: "certification" as const,
  verifyUrl: `https://verify.skilljar.com/c/${code}`,
  pdfPath: `/certificates/${file}`,
  thumb: `/certificates/thumbs/${code}.png`,
}));

/**
 * Every certificate, exam and seminar: the one count the sidebar, the homepage and
 * /certifications all show (2026-12-01; they used to say 5, 06 and 8).
 */
export const certTotal = anthropicCerts.length + credentials.length;

/** Certification issuer → logo file in public/, or null for the award icon (no logo source yet). */
export const issuerLogos: Record<string, string | null> = {
  CSC: "/logos/certs/csc.svg",
  "BU College of Science": "/logos/certs/bicol-university.jpg",
  // shortcut: the award icon until Jerwin supplies the files (no public source could be downloaded).
  // Upgrade: save them under public/logos/certs/, list them in SOURCES.md, set the paths here.
  UNC: null,
  "PROXY by The Oriental": null,
};

/** The issuer's logo file, null for "initials on purpose"; an issuer missing from the map is a bug. */
export function issuerLogo(issuer: string): string | null {
  if (!(issuer in issuerLogos)) throw new Error(`issuerLogos has no entry for "${issuer}" (src/content/home/home.ts)`);
  return issuerLogos[issuer];
}

/**
 * The tools Jerwin works with every day (from his secondbrain vault), shown in the moving strip
 * under the stack and on /experience. Homepage-only on purpose: the résumé's skills list and the
 * PDF stay as they are.
 */
export const toolsIUse = [
  "Claude Code",
  "VS Code",
  "ChatGPT",
  "Gemini",
  "Obsidian",
  "GitHub",
  "Vite",
  "Node.js",
  "Git Bash",
  "PowerShell",
  "Remotion",
  "HyperFrames",
  "ElevenLabs",
] as const;

/** Stack filter groups on the homepage (skills.ts categories); generic skills are left out. */
export const stackFilterGroups = ["Languages", "Testing", "Web", "Data & cloud"] as const;

/** Organisations Jerwin is a member of. Empty until there is a real one with a public source. */
export const affiliations: { name: string; role: string; source: string }[] = [];

export const sections: Section[] = [
  { id: "blog", title: "blog", more: { label: "All posts", href: "/blog" } },
  { id: "projects", title: "projects", more: { label: "All projects", href: "/projects" } },
  { id: "method", title: "how I work" },
  { id: "experience", title: "experience", more: { label: "Full history", href: "/experience" } },
  { id: "certifications", title: "certifications", more: { label: "All certifications", href: "/certifications" } },
  // Hidden until one real quote exists (ADR 0007): empty "Coming soon" cards read as a gap.
  { id: "recommendations", title: "recommendations", hidden: !recommendations.some((r) => r.kind === "real") },
  { id: "affiliations", title: "affiliations", hidden: affiliations.length === 0 },
  { id: "github", title: "github" },
];

/* ------------------------------------------------------------------ round 3 (ADR 0015) */

export type OfferingKind = "app" | "web" | "tool" | "auto" | "ai" | "video" | "team";

/**
 * Services (round 3, replaces "Right now"): a numbered list with one picture panel (pick B,
 * 2026-11-29). Jerwin asked for plain descriptions of each service: no project or client names
 * here (round-3.test.ts). The proof lives in the carousel and Work sections below. Every line
 * approved by Jerwin on 2026-11-29 (the AI one in his chosen short form).
 */
export const offerings: { kind: OfferingKind; title: string; body: string }[] = [
  { kind: "app", title: "Web & mobile apps", body: "Installable apps that work on any phone or laptop, taken from the first idea to launch day: designed, built and tested on real devices." },
  { kind: "web", title: "Business websites", body: "A fast, mobile-friendly website built from your own brand, photos and words, so customers can find you, trust you and get in touch." },
  { kind: "tool", title: "Internal tools", body: "A team’s spreadsheets turned into one simple system with one login and one source of truth, so work stops getting lost between files." },
  { kind: "auto", title: "Automation & data", body: "Reports that build themselves from the exports you already have, and dashboards that show the numbers your team checks every day." },
  { kind: "ai", title: "AI workflows", body: "AI put to work for your team, set up simply and safely." },
  { kind: "video", title: "Promo videos", body: "Short videos that show an app or a service in action, made in code so they are quick to update when the product changes." },
  { kind: "team", title: "Rollout & training", body: "I stay after launch: demos for the team, short how-to guides, and quick fixes and changes as people start using it." },
];

/** The project carousel (round 3, replaces the "Live now" banner), front card first. */
export const carousel = ["lovewin", "tambi", "barato", "team-ops-suite"];

/**
 * Brand logos each Stack row fans out (round 3 fixes round 2's generic icons: only real logos,
 * checked by round-3.test.ts). The row's text still comes from skills.ts.
 */
const STACK_LOGOS: Record<string, string[]> = {
  Languages: ["Python", "TypeScript", "Java", "C"],
  Testing: ["pytest", "Vitest", "Playwright"],
  Web: ["React", "Next.js", "SvelteKit", "Hono", "Tailwind CSS"],
  "Data & cloud": ["Cloudflare Workers", "Supabase", "Drizzle ORM", "GitHub Actions", "Vercel"],
  "AI / ML": ["Claude", "ChatGPT", "Gemini"],
  Tools: ["Workday", "Git & GitHub", "GitHub", "WordPress", "MS Office"],
};

/** The homepage Stack rows: every skills.ts group that has logos (Spoken stays on /stack). */
export const stackRows = skills
  .filter((g) => STACK_LOGOS[g.category])
  .map((g) => ({ category: g.category, items: g.items.map((i) => i.name), logos: STACK_LOGOS[g.category] }));

/**
 * The Experience timeline's stops (round 4, ADR 0016). `logo`: the employer's own logo file in
 * public/ (Sagility's from its website, BU's from public/logos/certs); `icon`: a drawn icon for
 * work that has no employer logo (never a letter placeholder, his rule). `label` stands in for a
 * duration when a job has no start month.
 */
export const jobFacts: Record<string, { label?: string; logo?: string; icon?: "code" }> = {
  sagility: { logo: "/logos/companies/sagility.svg" },
  independent: { label: "side work", icon: "code" },
  "bu-nlp": { label: "internship", logo: "/logos/certs/bicol-university.jpg" },
};
