// Content for the pages built on the reference's layouts (ADR 0008): Gear. (Services lists
// the homepage's seven services since 2026-12-01; see content/home/home.ts `offerings`.)
// Every list starts EMPTY on purpose: nothing here may be invented (PRODUCT.md, "never
// fabricate"). While a list is empty its page shows clearly labelled placeholder slots
// ("Gear slot"). Add a real item and its slot disappears.

export interface GearItem {
  name: string;
  detail: string;
  /** A cut-out photo in public/: shown dithered, in colour on hover. */
  image?: string;
}

export const gear: GearItem[] = [];

/** How many placeholder slots each empty list shows, matching the reference's layouts. */
export const SLOTS = { gear: 6 } as const;

