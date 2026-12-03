// The shapes behind the Thwip! web and its tingle (ADR 0040): plain numbers, no canvas, so they can
// be tested. `web-fx.ts` draws them; `Poke.tsx` draws the tingle squiggles.

/** The rope: two fine fibres twisting around one hairline core. Clean: no loops, no fuzz (Jerwin, 2026-12-03). */
export const ROPE = { fibres: 2, twist: 0.8, core: 1, loops: 0, hairs: 0, lambda: 22 } as const;

/** The fan the rope flares into where it lands. Kept narrow on purpose (Jerwin, 2026-12-03). */
export const FAN = { K: 13, length: 105, halfAngle: 34, rings: 5 } as const;

/** Directions (degrees, 0 = right, -90 = up) of the five tingle squiggles above the button. */
export const TINGLE = [-155, -122, -90, -58, -25] as const;

export interface Loop {
  u: number;
  side: 1 | -1;
  h: number;
  w: number;
}
export interface Hair {
  u: number;
  side: 1 | -1;
  l: number;
  k: number;
}
export interface Radial {
  /** Direction in radians. */
  a: number;
  L: number;
  /** How far the thread bows from a straight line (sign sets the side). */
  bow: number;
  main: boolean;
  delay: number;
}
export interface WebShape {
  loops: Loop[];
  hairs: Hair[];
  radials: Radial[];
}

/** A small seeded random generator (mulberry32), so one web keeps its look on every frame. */
export function rng(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** The look of one web, from its seed. `dir` is the rope's direction in radians. */
export function makeWebShape(seed: number, dir: number): WebShape {
  const R = rng(seed);
  const side = (): 1 | -1 => (R() < 0.5 ? -1 : 1);
  const loops = Array.from({ length: ROPE.loops }, () => ({ u: 0.1 + R() * 0.7, side: side(), h: 5 + R() * 5, w: 12 + R() * 10 }));
  const hairs = Array.from({ length: ROPE.hairs }, () => ({ u: 0.02 + R() * 0.9, side: side(), l: 2 + R() * 3.5, k: (R() - 0.5) * 1.2 }));
  const half = (FAN.halfAngle * Math.PI) / 180;
  const radials = Array.from({ length: FAN.K }, (_, k) => {
    const f = k / (FAN.K - 1);
    const off = Math.max(-half, Math.min(half, (f - 0.5) * 2 * half + (R() - 0.5) * 0.1));
    const mid = Math.abs(f - 0.5) * 2;
    return {
      a: dir + off,
      L: FAN.length * (0.72 + R() * 0.28) * (1 - 0.3 * mid),
      bow: -(f - 0.5) * 1.15 + (R() - 0.5) * 0.25,
      main: k % 2 === 0,
      delay: R() * 0.05,
    };
  });
  return { loops, hairs, radials };
}

/** One tingle squiggle: a short wavy stroke fanned out from the button's centre, as an SVG path. */
export function tingleD(deg: number): string {
  const r = (deg * Math.PI) / 180;
  const dx = Math.cos(r);
  const dy = Math.sin(r);
  let d = "";
  for (let i = 0; i <= 8; i++) {
    const along = 48 + i * (22 / 8);
    const wave = Math.sin(i * 1.5) * 3.2;
    d += `${i ? "L" : "M"}${(dx * along - dy * wave).toFixed(1)} ${(dy * along + dx * wave).toFixed(1)}`;
  }
  return d;
}
