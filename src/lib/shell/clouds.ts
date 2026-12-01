/**
 * The drifting sea of dithered clouds along the bottom of the page.
 *
 * Three parallax tiers are generated into an 800px-wide tile that repeats, so the
 * drift is a single infinite `translateX` with no seam. Each tier is a coverage
 * field (-1 = empty sky, >= 0 = cloud; higher = denser fringe, and anything past
 * ~1.75 always paints as fringe — deep lobe centres and thin domes do), turned into
 * pixels by ordered dithering: a cloud is a solid white body with a grey
 * checkerboard fringe, which is what makes it read as deliberate pixel art
 * rather than a blurred gradient.
 */

import { bayerAt, rand } from "./dither";

/** The tile repeats every 800 logical pixels. */
export const TILE = 800;

export interface Tier {
  /** Where the flat cloud base sits, as a fraction of tier height (>1 = below the canvas). */
  base: number;
  /** Lobe radius range, as a fraction of tier height. Small keeps the lobes reading as lobes. */
  r: [number, number];
  /** How far lobes may pile above the base. */
  pile: number;
  /** Extra random spacing between clusters; 0 = continuous bank. */
  gap: number;
  /** CSS px per second of drift. Nearer tiers move faster. */
  speed: number;
}

/** Far to near. The far tier is drawn as haze only, which is what gives the bank depth. */
export const TIERS: Tier[] = [
  { base: 0.5, r: [0.03, 0.07], pile: 0.06, gap: 2.2, speed: 3 },
  { base: 0.8, r: [0.07, 0.14], pile: 0.18, gap: 0.8, speed: 5 },
  { base: 1.1, r: [0.14, 0.3], pile: 0.34, gap: 0, speed: 8 },
];

/**
 * Build one tier's coverage field: `TILE * height` floats, -1 for open sky.
 *
 * Clusters of 4-8 circular lobes are laid along the tile and filled downward to a
 * flat base row, each pixel lit by a fixed light direction (up and to the left),
 * then the tops of each cluster are domed above the base so the bank is not a slab.
 */
export function cloudField(height: number, { base, r, pile, gap }: Tier): Float32Array {
  const field = new Float32Array(TILE * height).fill(-1);
  const baseRow = Math.min(height, Math.round(base * height));

  for (let x = 0; x < TILE; ) {
    const lobeScale = rand(r[0], r[1]) * height;
    const half = lobeScale * rand(1.6, 3); // half the cluster's width

    // Lobes across the cluster: taller in the middle, shorter at the shoulders.
    const lobes = Array.from({ length: Math.round(rand(4, 8)) }, () => {
      const off = rand(-1, 1); // -1 = left shoulder, 0 = centre, 1 = right shoulder
      const radius = Math.max(3, lobeScale * rand(0.5, 1) * (1 - 0.45 * Math.abs(off)));
      return {
        cx: x + half + off * half,
        cy: base * height - radius * rand(0.2, 0.7) - (1 - off * off) * pile * height * Math.random(),
        radius,
      };
    }).sort((a, b) => a.cy - b.cy); // far lobes first, so near ones paint over them

    for (const { cx, cy, radius } of lobes) {
      for (let y = Math.max(0, Math.round(cy - radius)); y < baseRow; y++) {
        const dy = y - cy;
        // Above the centre it is a circle; below it flares slightly into the base.
        const spanAt = dy < 0 ? Math.sqrt(Math.max(0, radius * radius - dy * dy)) : radius + 0.6 * dy;
        for (let dx = -Math.round(spanAt); dx <= spanAt; dx++) {
          const dist = Math.hypot(dx, dy);
          const col = ((Math.round(cx) + dx) % TILE + TILE) % TILE;
          // Light from up-left: (0.55, 0.83) dotted with the surface direction.
          const lit = Math.min(1, Math.max(0, (0.55 * dx + 0.83 * dy) / Math.max(radius, dist) - 0.05) / 0.85);
          field[TILE * y + col] = lit * Math.max(0, 1 - (dist - radius) / radius);
        }
      }
    }
    x += 2 * half * (1 + gap * Math.random());
  }

  domeTops(field, height, baseRow, r[1]);
  return field;
}

/**
 * Round off the flat base row: for each run of filled columns, raise a dome above
 * `baseRow` whose height follows a half-ellipse with a little sine wobble, so the
 * bank's silhouette is lumpy instead of a straight cliff.
 */
function domeTops(field: Float32Array, height: number, baseRow: number, maxR: number) {
  if (baseRow >= height) return;
  const top = (baseRow - 1) * TILE;
  // Start walking from a column that is open, so a run can never be split by the seam.
  const origin = field.subarray(top, top + TILE).indexOf(-1);
  if (origin < 0) return;

  for (let i = 1, start = -1; i <= TILE; i++) {
    const filled = field[top + ((origin + i) % TILE)] >= 0;
    if (filled) {
      if (start < 0) start = i;
      continue;
    }
    if (start < 0) continue;

    const halfRun = (i - start) / 2;
    const peak = Math.min(0.6 * halfRun, maxR * height * 0.8);
    const phase = rand(0, 6.3);
    for (let c = start; c < i; c++) {
      const t = (c + 0.5 - start - halfRun) / halfRun; // -1..1 across the run
      const col = (origin + c) % TILE;
      const h = peak * Math.sqrt(1 - t * t) * (0.75 + 0.25 * Math.sin(0.4 * c + phase));
      for (let k = 0; k < h && baseRow + k < height; k++) {
        field[(baseRow + k) * TILE + col] = Math.max(field[top + col], ((k + 1) / h) ** 2);
      }
    }
    start = -1;
  }
}

/** Solid cloud body. */
const BODY = 255;
/** The dithered fringe, and the far tier's haze. */
const FRINGE = 218;

/**
 * Turn a coverage field into RGBA bytes. `far` tiers get an extra vertical haze ramp in
 * the open sky, which is what makes the horizon fade rather than end.
 *
 * Pure, so it can be tested without a canvas; `paintField` wraps it for drawing.
 */
export function paintPixels(field: Float32Array, height: number, far: boolean): Uint8ClampedArray {
  const px = new Uint8ClampedArray(field.length * 4);
  for (let i = 0; i < field.length; i++) {
    const x = i % TILE;
    const y = Math.floor(i / TILE);
    const inBody = field[i] >= 0;
    const coverage = inBody
      ? 0.56 * field[i]
      : far
        ? 0.3 * Math.max(0, y / height - 0.3 + rand(-0.1, 0.1))
        : 0;
    const dithered = coverage > bayerAt(x, y);
    if (dithered) px[4 * i] = px[4 * i + 1] = px[4 * i + 2] = FRINGE;
    else if (inBody) px[4 * i] = px[4 * i + 1] = px[4 * i + 2] = BODY;
    px[4 * i + 3] = dithered || inBody ? 255 : 0;
  }
  return px;
}

/** `paintPixels`, as an ImageData ready for `putImageData`. Browser only. */
export function paintField(field: Float32Array, height: number, far: boolean): ImageData {
  return new ImageData(paintPixels(field, height, far) as Uint8ClampedArray<ArrayBuffer>, TILE, height);
}
