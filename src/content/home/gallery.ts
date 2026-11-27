// Screenshots of the live projects (scripts/capture-projects.ts), for row thumbnails and the
// case-study gallery. Homepage-only: outside src/content/data/, so the PDF fingerprint is unaffected.
// Only projects with a public live site have shots; CPT Tools is the employer's and never will.
export const gallery: Record<string, { src: string; alt: string }[]> = {
  lovewin: [
    { src: "/images/projects/lovewin-1.jpg", alt: "Lovewin's home page on a laptop: wrap a gift, or post a Vase link" },
    { src: "/images/projects/lovewin-2.jpg", alt: "Lovewin's home page on a phone" },
  ],
  barato: [
    { src: "/images/projects/barato-1.jpg", alt: "Barato on a laptop: pick a chain, a budget and how many are eating" },
    { src: "/images/projects/barato-2.jpg", alt: "Barato on a phone" },
  ],
};

/** The project whose row gets the sky and the mascot on the homepage. */
export const highlighted = "lovewin";
