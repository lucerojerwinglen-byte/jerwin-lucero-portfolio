// The /links page and the sidebar's Links count. Built from the content files, so a new live
// app or public repo shows up by itself. Homepage-only.
//
// ADR 0025 (2026-12-02): every tile is dithered art (scripts/make-art.mjs), not a generic icon.
// The network logos are the real brand shapes run through the same dither; live apps and repos use
// the project's dithered cover.
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { publicLiveUrl } from "@/lib/home/status";

/** `cover`: a project cover (light on dark, inverted by day); otherwise black-on-clear art. */
type Item = { label: string; sub: string; href: string; art: string; cover?: boolean };

const host = (href: string) => new URL(href).host.replace(/^www./, "");
const art = (name: string) => `/images/art/${name}.png`;
// Lovewin and Tambi have no cover on /projects (they show their app icons there), so Links draws
// its own; every other project already has one.
const cover = (slug: string) => `/images/covers/${slug}.png`;

/** Built from the content files, so a new live app or repo shows up here by itself. */
export const LINKS: { title: string; items: Item[] }[] = [
  {
    title: "Reach me",
    items: [
      { label: "Email", sub: site.email, href: `mailto:${site.email}`, art: art("email") },
      { label: "GitHub", sub: new URL(site.social.github).pathname.slice(1), href: site.social.github, art: art("github") },
      { label: "Résumé PDF", sub: site.resumePdfName, href: site.resumePdfPath, art: art("resume") },
    ],
  },
  {
    title: "Social",
    items: [
      { label: "Facebook", sub: host(site.social.facebook), href: site.social.facebook, art: art("facebook") },
      { label: "Instagram", sub: host(site.social.instagram), href: site.social.instagram, art: art("instagram") },
      { label: "X", sub: host(site.social.x), href: site.social.x, art: art("x") },
    ],
  },
  {
    title: "Live apps",
    items: projects
      .filter((p) => publicLiveUrl(p))
      .map((p) => ({ label: p.title, sub: new URL(p.liveUrl!).host, href: p.liveUrl!, art: cover(p.slug), cover: true })),
  },
  {
    title: "Code",
    items: projects
      .filter((p) => p.repoUrl)
      .map((p) => ({ label: p.title, sub: new URL(p.repoUrl!).pathname.slice(1), href: p.repoUrl!, art: cover(p.slug), cover: true })),
  },
];

export const linkCount = LINKS.reduce((n, g) => n + g.items.length, 0);
