// Content for the pages built on the reference's layouts (ADR 0008): Consulting, Courses,
// Webinars, Shop, Gear. Every list starts EMPTY on purpose: nothing here may be invented
// (PRODUCT.md, "never fabricate"). While a list is empty its page shows clearly labelled
// placeholder slots ("Service slot · Coming soon"). Add a real item and its slot disappears.
// Homepage-only: outside src/content/data/, so the résumé PDF fingerprint is unaffected.

/** The pattern drawn in a service card's dithered header. */
export type ArtKind = "waves" | "orbit" | "grid" | "rings";

export interface Service {
  title: string;
  /** As you want it shown, e.g. "From ₱20,000" or "Custom pricing". */
  price: string;
  body: string;
  art: ArtKind;
}

export interface Course {
  title: string;
  /** e.g. "3 lessons · Free". */
  meta: string;
  href: string;
  /** Shows a lock and a chip, e.g. "Donation". */
  locked?: { chip: string };
}

export interface Review {
  quote: string;
  by: string;
  /** 1 to 5. */
  stars: number;
}

export interface Webinar {
  title: string;
  /** e.g. "Community milestone · 150+ attended". */
  sub: string;
  /** As shown, e.g. "Aug 30, 2026". */
  date: string;
}

export interface Product {
  title: string;
  body: string;
  /** e.g. "Free". */
  price: string;
  /** e.g. "2 prompts". */
  tag: string;
  href: string;
  /** A file in public/, 4:5. */
  cover: string;
}

export interface GearItem {
  name: string;
  detail: string;
  /** A cut-out photo in public/: shown dithered, in colour on hover. */
  image?: string;
}

export const services: Service[] = [];
export const courses: Course[] = [];
export const reviews: Review[] = [];
export const webinars: Webinar[] = [];
export const products: Product[] = [];
export const gear: GearItem[] = [];

/** How many placeholder slots each empty list shows, matching the reference's layouts. */
export const SLOTS = { services: 4, courses: 4, reviews: 2, webinars: 3, products: 2, gear: 6 } as const;

/** Art for the placeholder service slots, so all four patterns show. */
export const SLOT_ART: ArtKind[] = ["waves", "orbit", "grid", "rings"];
