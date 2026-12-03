/**
 * The still Mayon behind every page (ADR 0037): drawn once, never animated.
 *
 * Shape, after Jerwin's photo: half-width grows as 2.2 * depth^1.35 (a low, wide cone with a blunt top), gullies fan out from the summit as fixed sines
 * of the slope, a pale ash cap, the left face shaded and the right face lit, a crisp outline, and
 * a short dithered plume trailing left. Greys only. Pure, so it can be tested without a canvas.
 */

/** One canvas pixel is this many CSS px, upscaled without smoothing. Matches the clouds. */
export const CELL = 3;

const hex = (s: string): readonly [number, number, number] => {
  const n = parseInt(s.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

/** `ramp` runs from the sky colour (index 0) to the darkest/most contrasting cone shade. */
export function conePalette(night: boolean) {
  const ramp = (night
    ? ["#0f0f11", "#141417", "#1a1a1e", "#212126", "#28282e", "#303037"]
    : ["#fcfcfb", "#f1f1ee", "#e7e7e3", "#dddcd8", "#d2d2cd", "#c7c7c1"]
  ).map(hex);
  return {
    ramp,
    plumeBody: hex(night ? "#42424a" : "#ffffff"),
    plumeFringe: hex(night ? "#2e2e35" : "#dcdcd7"),
  };
}

/** Where the summit and base sit, in canvas cells. Narrow screens move it left and down. */
export function coneShape(w: number, h: number, narrow: boolean) {
  return {
    sx: (narrow ? 0.68 : 0.86) * w,
    pk: (narrow ? 0.6 : 0.38) * h,
    depth: (narrow ? 0.38 : 0.58) * h,
  };
}

/** 8x8 Bayer thresholds in (0,1). */
const BAYER8 = (() => {
  const build = (n: number): number[][] => {
    if (n === 2) return [[0, 2], [3, 1]];
    const p = build(n / 2);
    return Array.from({ length: n }, (_, y) =>
      Array.from({ length: n }, (_, x) => 4 * p[y % (n / 2)][x % (n / 2)] + [0, 2, 3, 1][(y < n / 2 ? 0 : 2) + (x < n / 2 ? 0 : 1)]),
    );
  };
  const b = build(8);
  const t = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) t[y * 8 + x] = (b[y][x] + 0.5) / 64;
  return t;
})();
const thresh = (x: number, y: number) => BAYER8[(y & 7) * 8 + (x & 7)];

const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
/** Gully frequency, phase, strength: fixed, so the picture never changes between visits. */
const GULLIES = Array.from({ length: 7 }, (_, i) => [10 + hash(i) * 26, hash(i + 20) * 6.28, 0.5 + 0.5 * hash(i + 40)] as const);

/** Draw the scene into `w * h` RGBA bytes. */
export function renderCone(w: number, h: number, night: boolean, narrow: boolean): Uint8ClampedArray {
  const out = new Uint8ClampedArray(w * h * 4);
  const { ramp, plumeBody, plumeFringe } = conePalette(night);
  const { sx, pk, depth } = coneShape(w, h, narrow);
  const last = ramp.length - 1;
  const shade = (v: number, x: number, y: number) => {
    const f = Math.max(0, Math.min(0.9999, v)) * last;
    const i = Math.floor(f);
    return ramp[f - i > thresh(x, y) ? Math.min(i + 1, last) : i];
  };

  for (let y = 0; y < h; y++) {
    const q = (y - pk) / depth;
    // A blunt, rounded top (a crater rim, as in the photo), not a needle: the half-width opens fast
    // to ~10 cells over the first rows, then flares as depth^1.35 (low and wide).
    const cap = 10 * Math.sqrt(Math.min(1, Math.max(q, 0) / 0.08));
    const base = 2.2 * depth * Math.pow(Math.max(q, 0), 1.35) + 1 + cap;
    const hwL = q < 0 ? -1 : base * 1.05;
    const hwR = q < 0 ? -1 : base * 0.96;
    for (let x = 0; x < w; x++) {
      const dx = x - sx;
      let p = 0;
      if (q >= 0 && (dx < 0 ? -dx <= hwL : dx <= hwR)) {
        const u = dx < 0 ? dx / hwL : dx / hwR;
        p = 0.6 - 0.22 * u; // shaded left face, lit right face
        const phi = dx / (y - pk + 3); // constant along a line from the summit
        let g = 0;
        for (const [f, ph, a] of GULLIES) g += a * Math.sin(phi * f + ph + 0.25 * Math.sin(y * 0.04 + f));
        g = Math.tanh((1.4 * g) / 2.5); // crisp ridges and channels
        p += 0.32 * g * Math.max(0, 1 - q * 1.1); // strongest on the upper cone
        if (q < 0.09) p = 0.12 + p * 0.25; // pale ash cap
        else if (q < 0.15) p *= 0.5 + ((q - 0.09) / 0.06) * 0.5;
        if (q > 0.6) p -= (0.08 * (q - 0.6)) / 0.4; // softer lower slopes
        if (Math.abs(u) > 0.95) p += 0.1; // crisp outline against the sky
        p = Math.max(0, Math.min(0.9, p * 0.85));
      }
      const c = shade(p, x, y);
      const o = (y * w + x) * 4;
      out[o] = c[0];
      out[o + 1] = c[1];
      out[o + 2] = c[2];
      out[o + 3] = 255;
    }
  }

  // Plume: a few lobes drifting left from the summit, dithered like the clouds.
  const lobes = 6;
  const step = narrow ? 4 : 6;
  for (let i = 0; i < lobes; i++) {
    const t = i / (lobes - 1);
    const lx = sx - 3 - i * step;
    const ly = pk - 3 - t * (narrow ? 5 : 8);
    const r = (narrow ? 2.4 : 3.4) * (0.7 + 0.6 * Math.sin(Math.min(1, t * 1.3) * Math.PI * 0.8));
    for (let y = Math.floor(ly - r - 2); y <= ly + r + 2; y++) {
      for (let x = Math.floor(lx - r - 2); x <= lx + r + 2; x++) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const d = Math.hypot(x - lx, (y - ly) * 1.3);
        const th = thresh(x, y);
        let col: readonly number[] | null = null;
        if (d < r - 1) col = t > 0.5 && th < (t - 0.5) * 1.6 ? null : plumeBody;
        else if (d < r + 1 && th < 0.5 - 0.4 * t) col = plumeFringe;
        if (col) {
          const o = (y * w + x) * 4;
          out[o] = col[0];
          out[o + 1] = col[1];
          out[o + 2] = col[2];
        }
      }
    }
  }
  // Clouds around the cone, like the photo: a long band lying across the slope, a thinner wisp
  // lower on the left, and a streak trailing off to the right. Fixed lobes, so it never changes.
  const k = depth / 200; // everything scales with the cone
  // [x offset, y offset as a fraction of depth, half-width, half-height]
  const puffs: [number, number, number, number][] = [];
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    puffs.push([(-230 + 340 * t + (hash(i + 60) - 0.5) * 18) * k, 0.28 + 0.03 * Math.sin(t * 5) + (hash(i + 80) - 0.5) * 0.03, (14 + hash(i + 100) * 14) * k, (5 + hash(i + 120) * 4) * k * (1.2 - 0.4 * t)]);
  }
  for (let i = 0; i < 7; i++) puffs.push([(-260 + i * 26) * k, 0.52 + (hash(i + 140) - 0.5) * 0.03, (12 + hash(i + 160) * 8) * k, (3.5 + hash(i + 180) * 2.5) * k]);
  for (let i = 0; i < 6; i++) puffs.push([(40 + i * 22) * k, -0.05 - i * 0.012 + (hash(i + 200) - 0.5) * 0.02, (10 + hash(i + 220) * 8) * k, (2.8 + hash(i + 240) * 2) * k]);
  for (const [ox, oy, rx, ry] of puffs) {
    const cx = sx + ox;
    const cy = pk + oy * depth;
    for (let y = Math.floor(cy - ry - 2); y <= cy + ry + 2; y++) {
      for (let x = Math.floor(cx - rx - 2); x <= cx + rx + 2; x++) {
        if (x < 0 || y < 0 || x >= w || y >= h) continue;
        const d = Math.hypot((x - cx) / rx, (y - cy) / ry) * (y > cy ? 1.35 : 1); // level base, puffy top
        const col = d < 0.7 ? plumeBody : d < 1 && thresh(x, y) < 1 - d ? plumeFringe : null;
        if (col) {
          const o = (y * w + x) * 4;
          out[o] = col[0];
          out[o + 1] = col[1];
          out[o + 2] = col[2];
        }
      }
    }
  }
  return out;
}
