// Screenshots of the live projects (scripts/capture-projects.ts), for row thumbnails and the
// case-study gallery. Homepage-only, so outside src/content/data/.
import { projects } from "@/content/data/projects";
import { carousel } from "./home";

// Projects with a public live site have shots. CPT Tools is the employer's, so its two shots come from a
// throwaway local copy seeded with invented names (never the real or the demo site); see ADR 0035.
export const gallery: Record<string, { src: string; alt: string }[]> = {
  lovewin: [
    { src: "/images/projects/lovewin-1.jpg", alt: "Lovewin's home page on a laptop: wrap a gift, or post a Vase link" },
    { src: "/images/projects/lovewin-2.jpg", alt: "Lovewin's home page on a phone" },
  ],
  "team-ops-suite": [
    { src: "/images/projects/cpt-tools-2.jpg", alt: "CPT Tools Hold Tracker: active hold cases with owner, approver, status and age, using invented names" },
    { src: "/images/projects/cpt-tools-1.jpg", alt: "CPT Tools home: eight tool cards, from the Hold Tracker to Case Forecast" },
  ],
  barato: [
    { src: "/images/projects/barato-1.jpg", alt: "Barato on a laptop: pick a chain, a budget and how many are eating" },
    { src: "/images/projects/barato-2.jpg", alt: "Barato on a phone" },
  ],
  // Roundel's Microsoft Store screenshots (from its repo, docs/store/screenshots), generic apps only.
  roundel: [
    { src: "/images/projects/roundel-1.jpg", alt: "Roundel's wheel of eight open apps over a code editor, Visual Studio Code picked" },
    { src: "/images/projects/roundel-2.jpg", alt: "Roundel's wheel with the Brave browser picked and a preview of its window in the centre" },
    { src: "/images/projects/roundel-3.jpg", alt: "Roundel's wheel with File Explorer picked; a badge shows it has two windows" },
    { src: "/images/projects/roundel-4.jpg", alt: "Roundel's wheel with Microsoft Edge picked and a preview of its window in the centre" },
  ],
};

/** The project whose row gets the sky and the mascot on /projects. */
export const highlighted = "lovewin";

/**
 * The carousel's picture per card (round 3, ADR 0015; logos for the live apps since round 4);
 * CPT Tools is the employer's, so it gets an illustration, never a screenshot.
 */
export const carouselShots: Record<string, { src: string; alt: string; logo?: boolean; bg?: string }> = {
  // Round 4 (ADR 0016): the two live apps show their own app icons on their brand colour.
  lovewin: { src: "/logos/projects/lovewin-512.png", alt: "Lovewin's app icon: Ottie the otter with a rose", logo: true, bg: "#1f5c45" },
  tambi: { src: "/logos/projects/tambi-512.png", alt: "Tambi's logo: the duck with an orange shopping bag", logo: true, bg: "#faf3ec" },
  barato: gallery.barato[0],
  // Roundel's own app icon (a sliced disc, one steel-blue slice popped out) on its navy.
  roundel: { src: "/logos/projects/roundel-512.png", alt: "Roundel's app icon: a wheel of eight slices, one popped out in steel blue", logo: true, bg: "#1f2937" },
  "team-ops-suite": { src: "/images/covers/team-ops-suite.png", alt: "Pixel illustration: a spreadsheet becoming app tiles" },
};

/**
 * Dither covers for the Work grid (drawn in the preview canvas: SVG, then a 4x4 Bayer dither at
 * 3 px, the site's own technique). Pet Flap and the CPT dashboard still owe real screenshots.
 */
export const covers: Record<string, { src: string; alt: string }> = {
  "cpt-excel-to-dashboard": { src: "/images/covers/cpt-excel-to-dashboard.png", alt: "Pixel art of a bar chart" },
  biasx: { src: "/images/covers/biasx.png", alt: "Pixel art of a face with a heat map" },
  "pet-flap": { src: "/images/covers/pet-flap.png", alt: "Pixel art of a winged paw" },
  "disaster-preparedness-chatbot": { src: "/images/covers/disaster-preparedness-chatbot.png", alt: "Pixel art of chat bubbles" },
  "filipino-cuisine-association-analysis": { src: "/images/covers/filipino-cuisine-association-analysis.png", alt: "Pixel art of a steaming bowl" },
  "inventory-management-system": { src: "/images/covers/inventory-management-system.png", alt: "Pixel art of shelves" },
  revelio: { src: "/images/covers/revelio.png", alt: "Pixel art of a magnifier" },
  // ADR 0024: the /projects rows use a cover for every project that has no app icon.
  barato: { src: "/images/covers/barato.png", alt: "Pixel art of a burger and a peso coin" },
  "team-ops-suite": { src: "/images/covers/team-ops-suite.png", alt: "Pixel art of a spreadsheet becoming app tiles" },
};

/**
 * The picture on a /projects row (ADR 0024): the real app icon where there is one (Lovewin, Tambi,
 * on their brand colour), otherwise the project's dithered cover.
 */
export function thumbOf(slug: string): { src: string; alt: string; icon: boolean; bg?: string } {
  const shot = carouselShots[slug];
  if (shot?.logo) return { src: shot.src, alt: shot.alt, icon: true, bg: shot.bg };
  const cover = covers[slug];
  if (!cover) throw new Error(`gallery.ts: no icon or cover for project "${slug}"`);
  return { ...cover, icon: false };
}

/** The Work grid: every project not in the carousel, the CPT dashboard first (it gets the wide slot). */
export const workProjects = projects
  .filter((p) => !carousel.includes(p.slug))
  .sort((a, b) => Number(b.slug === "cpt-excel-to-dashboard") - Number(a.slug === "cpt-excel-to-dashboard"));
