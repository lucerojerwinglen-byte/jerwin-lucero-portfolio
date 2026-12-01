/**
 * Ordered dithering primitives, shared by every pixel-art piece on the site:
 * the page reveal, the theme switch, the banner clouds, the name and the portrait.
 *
 * Everything here is pure except `reducedMotion`, so it is unit-testable.
 */

/** 4x4 Bayer matrix (values 0-15). Ordered dithering reads a pixel's threshold from it. */
export const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5] as const;

/** The Bayer threshold for a pixel, normalised to 0..1. */
export const bayerAt = (x: number, y: number) => (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16;

/** One logical pixel of the dither art, in CSS px. Everything is drawn at 1/3 scale and upscaled. */
export const DITHER_PX = 3;

/** How long a full-page dissolve runs. */
export const DITHER_MS = 1000;

/** easeInOutQuad — the dissolve accelerates, then settles. */
export const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * A per-pixel threshold field for the page dissolve: mostly a top-to-bottom ramp
 * (0.72) with noise (0.28) mixed in, so the page uncovers downward with a ragged edge
 * rather than as a clean wipe.
 */
export function ditherThresholds(w: number, h: number): Float32Array {
  const t = new Float32Array(w * h);
  for (let i = 0; i < t.length; i++) t[i] = (Math.floor(i / w) / h) * 0.72 + 0.28 * Math.random();
  return t;
}

export const reducedMotion = () =>
  typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Uniform random in [a, b). */
export const rand = (a: number, b: number) => a + Math.random() * (b - a);
