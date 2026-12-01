/**
 * The dealt-icon motion (round 2, ADR 0012), rebuilt from how jedtan.dev's Experience list
 * moves, at Jerwin's request: when a row becomes active its logos are "dealt" out of the
 * row's date into a fanned hand of cards, on damped springs. Pure maths only; the DOM side
 * is src/components/shell/Deal.tsx.
 */

/** A damped spring: stiffness `k`, damping `d`, unit mass. */
export type Preset = readonly [k: number, d: number];

/** The reference's five springs. */
export const PRESETS = {
  bouncy: [170, 14],
  snappy: [230, 24],
  gentle: [110, 20],
  lob: [90, 17],
  fade: [260, 32],
} as const satisfies Record<string, Preset>;

export class Spring {
  x: number;
  t: number;
  v = 0;
  k = 200;
  d = 22;
  constructor(x: number) {
    this.x = this.t = x;
  }
  /** Head for `target` on `preset`, keeping the current velocity. */
  to(target: number, [k, d]: Preset) {
    this.t = target;
    this.k = k;
    this.d = d;
  }
  /** Jump with no motion (reduced motion, or placing a tile before it is dealt). */
  set(x: number) {
    this.x = this.t = x;
    this.v = 0;
  }
  step(dt: number) {
    const a = -this.k * (this.x - this.t) - this.d * this.v;
    this.v += a * dt;
    this.x += this.v * dt;
  }
  get idle() {
    return Math.abs(this.v) < 0.04 && Math.abs(this.x - this.t) < 0.04;
  }
}

/** Radius of the arc the hand is fanned along, in px. */
export const ARC = 190;

export interface Pose {
  x: number;
  y: number;
  /** Rotation in degrees. */
  r: number;
}

/**
 * Where each of `count` tiles of `size` px rests, fanned around the point (`cx`, `cy`):
 * at most 9° apart and 36° in all, along a 190px arc, so the outer cards dip like a hand.
 * `x`/`y` are each tile's top-left corner.
 */
export function fanBase(count: number, cx: number, cy: number, size: number): Pose[] {
  const step = Math.min(9, 36 / Math.max(1, count - 1));
  return Array.from({ length: count }, (_, i) => {
    const r = (i - (count - 1) / 2) * step;
    const rad = (r * Math.PI) / 180;
    return {
      x: cx + ARC * Math.sin(rad) - size / 2,
      y: cy + ARC - ARC * Math.cos(rad) - size / 2,
      r: r === 0 ? 0 : r, // never -0
    };
  });
}

/** Tile `i`'s pose while tile `hovered` (-1: none) is pointed at: it lifts and straightens, the rest make room. */
export function hoverPose(base: Pose[], i: number, hovered: number): Pose & { s: number } {
  const b = base[i];
  if (hovered < 0) return { x: b.x, y: b.y, r: b.r, s: 1 };
  if (i === hovered) return { x: b.x, y: b.y - 8, r: 0, s: 1.1 };
  return { x: b.x + (i < hovered ? -10 : 10), y: b.y, r: b.r, s: 1 };
}

/** The velocity knock a tile already down gets when tile `landed` lands (`earlier` < `landed`). */
export function kickAfterLanding(landed: number, earlier: number) {
  const f = 1 / (landed - earlier);
  return { x: -70 * f, r: -60 * f, y: 24 * f };
}
