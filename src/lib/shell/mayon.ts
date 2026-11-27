/**
 * Mayon over a sea of clouds: the page background (ticket 27, built from the preview Jerwin
 * approved on 2026-11-27). A dithered volcano with a moonlit left flank, gullies, an ash cap,
 * an ember in the crater and Legazpi's lights at its foot; a full moon, the Milky Way and
 * stars; three tiers of drifting pixel cumulus and a sea of cloud closing over the bottom.
 *
 * Pure: `renderMayon` fills an RGBA buffer for a moment `t` (seconds), so the picture can be
 * tested without a browser. MayonSky.tsx puts it on screen, one canvas pixel per CELL px.
 *
 * Every smooth value is quantised through an 8x8 Bayer matrix, which is what makes the
 * gradients band like pixel art instead of an airbrush. Night and day are two times of day,
 * not an inversion: tone always rises toward the horizon, so one set of maths serves both.
 */

/** One scene pixel, in CSS px. */
export const CELL = 4;

/** Where things sit, as fractions of the screen. */
export const SUMMIT = { x: 0.7, y: 0.42 } as const;
export const MOON = { x: 0.255, y: 0.16, r: 0.031 } as const;
/** Below this the sea of cloud is solid. */
export const SEA_Y = 0.952;
const BASE_Y = 0.95;

type RGB = readonly [number, number, number];

export type Palette = {
  night: boolean;
  sky: RGB[];
  ridge: RGB;
  cone: RGB[];
  cloudFar: RGB;
  cloudNear: RGB;
  star: RGB[];
  moon: RGB[];
  /** The crater glow and the town lights: the scene's one colour. */
  acc: RGB;
  ember: RGB;
};

const hex = (s: string): RGB => {
  const n = parseInt(s.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export function mayonPalette(night: boolean): Palette {
  return {
    night,
    sky: (night
      ? ["#0e0e10", "#131317", "#19191f", "#202027", "#282830", "#31313a", "#3a3842"]
      : ["#fcfcfb", "#f7f7f5", "#f1f1ee", "#eaeae6", "#e2e2dd", "#dadad3", "#d2d2ca"]
    ).map(hex),
    ridge: hex(night ? "#0d0d11" : "#d2d2cc"),
    // the cone's own ramp: unlit flank .. moonlit flank
    cone: (night ? ["#06060a", "#0e0e14", "#191920", "#24242d"] : ["#b2b2ac", "#bfbfb9", "#cbcbc5", "#d6d6d0"]).map(hex),
    cloudFar: hex(night ? "#050508" : "#f4f4f1"),
    cloudNear: hex(night ? "#000000" : "#ffffff"),
    star: ["#52525e", "#9a9aa9", "#eaeaf4"].map(hex),
    moon: ["#a6a6b6", "#dcdce8", "#fbfbff"].map(hex),
    acc: hex(night ? "#ef6a3a" : "#c24a1d"),
    ember: hex(night ? "#ffb070" : "#e07a3c"),
  };
}

/* ---- ordered dither: 8x8 Bayer thresholds in 0..1 ---------------------------- */
const TH = (() => {
  const mk = (n: number): number[][] => {
    if (n === 2)
      return [
        [0, 2],
        [3, 1],
      ];
    const p = mk(n / 2);
    return Array.from({ length: n }, (_, y) =>
      Array.from({ length: n }, (_, x) => {
        const q = (y < n / 2 ? 0 : 2) + (x < n / 2 ? 0 : 1);
        return 4 * p[y % (n / 2)][x % (n / 2)] + [0, 2, 3, 1][q];
      }),
    );
  };
  const b = mk(8);
  const t = new Float32Array(64);
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) t[y * 8 + x] = (b[y][x] + 0.5) / 64;
  return t;
})();

/** A fixed pseudo-random number in 0..1 for a seed, so the scene is the same on every visit. */
const h = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

/* ---- clouds -------------------------------------------------------------------
   Cartoon cumulus: stacked circular lobes on a flat baseline, tallest in the middle with
   lower shoulders (equal lobes in a row read as a slab), filled solid, then faded out with
   a 50% checkerboard band and a sparser 25% band. Three depth tiers; the farthest is drawn
   as checker only, so it reads as haze. Lobe radius stays small (0.023-0.045 of the width):
   big circles approximate straight lines and the clouds read as a mountain range. */
type Cloud = {
  x0: number;
  base: number;
  s: number;
  sp: number;
  tier: number;
  lx: Float32Array;
  ly: Float32Array;
  lr: Float32Array;
  top: number;
  ext: number;
};

const CLOUDS: Cloud[] = (() => {
  const tiers = [
    { n: 8, base: 0.7, s: 0.023, sp: 0.0045, tier: 0 },
    { n: 7, base: 0.792, s: 0.032, sp: 0.011, tier: 1 },
    { n: 6, base: 0.884, s: 0.045, sp: 0.02, tier: 2 },
  ];
  const out: Cloud[] = [];
  let id = 0;
  for (const T of tiers) {
    for (let k = 0; k < T.n; k++, id++) {
      const sd = id * 7.3 + 1.1;
      const nl = 3 + ((h(sd) * 2) | 0);
      const lx = new Float32Array(nl);
      const ly = new Float32Array(nl);
      const lr = new Float32Array(nl);
      let top = 0;
      let ext = 0;
      for (let i = 0; i < nl; i++) {
        const f = nl > 1 ? i / (nl - 1) : 0.5;
        const mid = 1 - Math.abs(f - 0.5) * 2; // 1 in the middle, 0 at the ends
        const r = (0.62 + 0.38 * mid) * (0.86 + 0.28 * h(sd + i * 3.7));
        lx[i] = (i - (nl - 1) / 2) * 1.3 + (h(sd + i * 8.3) - 0.5) * 0.22;
        ly[i] = -r * (0.2 + 0.8 * mid) * (0.85 + 0.3 * h(sd + i * 5.1));
        lr[i] = r;
        top = Math.max(top, r - ly[i]);
        ext = Math.max(ext, Math.abs(lx[i]) + r);
      }
      out.push({
        x0: h(sd + 0.3),
        base: T.base + (h(sd + 9.1) - 0.5) * 0.018,
        s: T.s * (0.8 + 0.45 * h(sd + 2.2)),
        sp: T.sp,
        tier: T.tier,
        lx,
        ly,
        lr,
        top,
        ext: ext + 0.4,
      });
    }
  }
  return out;
})();

const PLUME = 11;

/** Everything about the picture that depends only on the screen size. */
export type Scene = {
  w: number;
  h: number;
  /** Distant hills: their top edge per column. */
  ridge: Float32Array;
  /** The horizon glow behind the cone, per column. */
  bloom: Float32Array;
  /** The cone's half-width per row; negative where there is no cone. */
  halfWidth: Float32Array;
  /** x, y, magnitude, twinkle phase: four numbers per star. */
  stars: number[];
  /** Pixels where bare sky shows (stars only land there). Reused between frames. */
  skyMask: Uint8Array;
};

export function mayonScene(w: number, h_: number): Scene {
  const H = h_;
  const ridge = new Float32Array(w);
  const bloom = new Float32Array(w);
  for (let x = 0; x < w; x++) {
    const u = x / w;
    ridge[x] = (0.85 - 0.03 * Math.sin(u * 7.1 + 1.2) - 0.02 * Math.sin(u * 13.7 + 0.4) - 0.011 * Math.sin(u * 23.3 + 2.2)) * H;
    const e = (u - SUMMIT.x) / 0.34;
    bloom[x] = Math.exp(-e * e);
  }
  const halfWidth = new Float32Array(H);
  const pk = SUMMIT.y * H;
  const bs = BASE_Y * H;
  for (let y = 0; y < H; y++) {
    if (y < pk || y > bs) {
      halfWidth[y] = -1;
      continue;
    }
    const q = (y - pk) / (bs - pk);
    halfWidth[y] = 3 + 0.255 * w * Math.pow(q, 1.12) + 0.105 * w * Math.pow(q, 3.4);
  }
  // 60% scattered, 40% crowded along the Milky Way
  const stars: number[] = [];
  const n = Math.round((w * H) / 330);
  for (let i = 0; i < n; i++) {
    const sx = h(i * 1.13) * w;
    let sy: number;
    if (i % 5 < 2) sy = h(i * 2.31) * H * 0.86;
    else {
      const band = (0.15 + 0.33 * (sx / w)) * H;
      const k2 = h(i * 6.19);
      sy = band + (h(i * 4.77) - 0.5) * (k2 * k2) * H * 0.26;
    }
    if (sy < 0 || sy >= H) continue;
    stars.push(sx | 0, sy | 0, h(i * 5.71), h(i * 9.13) * 6.283);
  }
  return { w, h: H, ridge, bloom, halfWidth, stars, skyMask: new Uint8Array(w * H) };
}

// Per-frame scratch, hoisted out of the pixel loops.
const CCX = new Float32Array(CLOUDS.length);
const CCB = new Float32Array(CLOUDS.length);
const CCS = new Float32Array(CLOUDS.length);
const CCT = new Float32Array(CLOUDS.length);
const CIDX = new Int32Array(CLOUDS.length);
const QX = new Float32Array(PLUME);
const QY = new Float32Array(PLUME);
const QR = new Float32Array(PLUME);
const QA = new Float32Array(PLUME);

/** Paint the scene at `t` seconds into `out` (RGBA, scene.w * scene.h * 4). */
export function renderMayon(out: Uint8ClampedArray, scene: Scene, P: Palette, t: number) {
  const { w: W, h: H, ridge, bloom, halfWidth, stars, skyMask } = scene;
  const night = P.night;
  const sky = P.sky;
  const nsky = sky.length - 1;
  const cx = SUMMIT.x * W;
  const pk = SUMMIT.y * H;
  const lift = H * 0.03;
  const seaY = SEA_Y * H;

  for (let i = 0; i < CLOUDS.length; i++) {
    const c = CLOUDS[i];
    CCX[i] = (((c.x0 + t * c.sp) % 1.46) - 0.23) * W;
    CCS[i] = c.s * W;
    CCB[i] = c.base * H - lift;
    CCT[i] = CCB[i] - c.top * CCS[i] - 5;
  }
  for (let k = 0; k < PLUME; k++) {
    const pp = (t * 0.021 + k / PLUME) % 1;
    QX[k] = cx + pp * W * 0.14 + Math.sin(k * 2.1 + t * 0.21) * W * 0.016;
    QY[k] = pk - 2 - pp * H * 0.32;
    QR[k] = H * 0.011 + pp * H * 0.058;
    QA[k] = 0.8 - pp * 0.7;
  }
  const mx = MOON.x * W;
  const my = MOON.y * H;
  const mr = MOON.r * W;
  const mr2 = mr * mr;
  const halo = mr * 4.2;

  let idx = 0;
  for (let y = 0; y < H; y++) {
    // Two dither grids: fine for edges and small shapes, coarse for the big gradients.
    const yf = y / H;
    const rowTh = (y & 7) * 8;
    const rowThC = ((y >> 1) & 7) * 8;
    const grad = 0.58 * Math.pow(yf, 1.55); // horizon glow
    const bloomY = Math.pow(yf, 2.1) * 0.3;
    const hw = halfWidth[y];
    const dmy = y - my;
    const dmy2 = dmy * dmy;
    // which clouds touch this row, nearest tier first
    let pn = 0;
    for (let i = CLOUDS.length - 1; i >= 0; i--) if (y <= CCB[i] && y >= CCT[i]) CIDX[pn++] = i;

    for (let x = 0; x < W; x++, idx++) {
      const th = TH[rowTh + (x & 7)];
      const thC = TH[rowThC + ((x >> 1) & 7)];
      let col: RGB | null = null;
      let bare = 0;

      /* the sea of cloud closing over the bottom of the frame */
      if (y >= seaY) col = P.cloudNear;
      else if (y >= seaY - 2.5 && (x + y) & 1) col = P.cloudNear;
      else if (y >= seaY - 4.5 && (x & 1) === 0 && (y & 1) === 0) col = P.cloudNear;

      /* clouds, nearest first */
      for (let i = 0; i < pn && col === null; i++) {
        const j = CIDX[i];
        const s = CCS[j];
        const c = CLOUDS[j];
        const ddx = x - CCX[j];
        const ex = c.ext * s;
        if (ddx < -ex || ddx > ex) continue;
        let dmin = 1e9;
        const byy = y - CCB[j];
        for (let k = 0; k < c.lx.length; k++) {
          const ox = ddx - c.lx[k] * s;
          const oy = byy - c.ly[k] * s;
          const dl = Math.sqrt(ox * ox + oy * oy) - c.lr[k] * s;
          if (dl < dmin) dmin = dl;
        }
        const body = c.tier === 2 ? P.cloudNear : P.cloudFar;
        if (c.tier === 0) {
          if (dmin < 1.5) {
            if ((x + y) & 1) col = body;
          } else if (dmin < 3.2 && (x & 1) === 0 && (y & 1) === 0) col = body;
        } else if (dmin < 0) col = body;
        else if (dmin < 2.4) {
          if ((x + y) & 1) col = body;
        } else if (dmin < 4.6 && (x & 1) === 0 && (y & 1) === 0) col = body;
      }

      /* the cone */
      if (col === null && hw > 0) {
        const dx = x - cx;
        const adx = Math.abs(dx);
        if (adx < hw) {
          if (y < pk + 2.4 && adx < 2.4) {
            // The summit crater: the ember sits inside the mouth, not above the peak.
            if (night) {
              const en = 1 - (adx / 2.4) * 0.6 - ((y - pk) / 2.4) * 0.4;
              col = en > 0.74 ? P.ember : en * 1.35 > th ? P.acc : P.cone[0];
            } else col = P.cone[0];
          } else {
            const q = (y - pk) / (0.53 * H);
            const u = dx / hw;
            // The moon is to the left, so the left flank is lit and the right falls away.
            // Gullies run down the slope; the summit keeps a paler ash cap.
            const lit = Math.min(1, Math.max(0, (0.42 - u) / 1.05));
            const gul = 0.5 + 0.5 * Math.sin(u * 13 + q * 3.1 + Math.sin(u * 31) * 0.4);
            let ct = lit * lit * (0.92 - 0.34 * gul);
            if (q < 0.12) ct += 0.16 * (1 - q / 0.12); // ash cap
            if (adx > hw - 2 && dx < 0) ct += 0.45; // rim light
            if (ct > 1) ct = 1;
            const ci = ct * 2.999;
            let ck = ci | 0;
            if (ci - ck > th) ck++;
            if (ck > 3) ck = 3;
            col = P.cone[ck];
            // Legazpi, awake at the foot of the volcano
            if (night && q > 0.96 && h(x * 5.9 + ((y * 2) | 0) * 13.1) > 0.992) col = P.acc;
          }
        } else if (adx < hw + 1.3 && 1 - (adx - hw) / 1.3 > th) col = P.cone[0]; // dithered rim
      }

      /* distant hills */
      if (col === null) {
        const ry = ridge[x];
        if (y >= ry) col = P.ridge;
        else if (y > ry - 1.6 && 1 - (ry - y) / 1.6 > th) col = P.ridge;
      }

      /* sky */
      if (col === null) {
        let tone = grad + bloomY * bloom[x];
        if (night) {
          // Milky Way: a soft band from upper left to the right
          const mwc = (yf - (0.15 + 0.33 * (x / W))) / 0.075;
          tone += Math.exp(-mwc * mwc) * 0.27 * (0.45 + 0.55 * h(x * 3.7 + y * 1.3));
          // the full moon, with a tight halo
          const dmx = x - mx;
          const dd2 = dmx * dmx + dmy2;
          if (dd2 < halo * halo) {
            const dn = 1 - Math.sqrt(dd2) / halo;
            tone += dn * dn * dn * 0.55;
            if (dd2 < mr2) {
              // Limb darkening plus soft maria; a phase terminator read as a broken ring.
              const rr = Math.sqrt(dd2) / mr;
              const u = dmx / mr;
              const v = dmy / mr;
              let lt = 1 - 0.42 * rr * rr;
              if (h(((u * 4.5 + 9) | 0) * 3.1 + ((v * 4.5 + 9) | 0) * 7.7) > 0.66) lt -= 0.2;
              lt = Math.min(1, Math.max(0, lt));
              const mi = lt * 2.999;
              let mk = mi | 0;
              if (mi - mk > th) mk++;
              if (mk > 2) mk = 2;
              col = P.moon[mk];
            }
          }
        }
        // the plume rising from the vent
        let pl = 0;
        for (let k = 0; k < PLUME; k++) {
          const qx = x - QX[k];
          const qy = (y - QY[k]) * 1.45;
          const qd = Math.sqrt(qx * qx + qy * qy);
          if (qd < QR[k]) pl += (1 - qd / QR[k]) * QA[k];
        }
        if (pl > 0) tone += pl * 0.85;
        if (col === null) {
          tone = Math.min(1, Math.max(0, tone));
          const si = tone * nsky;
          let sk = si | 0;
          if (si - sk > thC) sk++;
          if (sk > nsky) sk = nsky;
          col = sky[sk];
          bare = 1;
        }
      }

      skyMask[idx] = bare;
      const o = idx << 2;
      out[o] = col[0];
      out[o + 1] = col[1];
      out[o + 2] = col[2];
      out[o + 3] = 255;
    }
  }

  /* stars last, only where bare sky shows */
  if (night) {
    for (let i = 0; i < stars.length; i += 4) {
      const si = stars[i + 1] * W + stars[i];
      if (!skyMask[si]) continue;
      const b = stars[i + 2] + 0.2 * Math.sin(t * 0.9 + stars[i + 3]);
      if (b < 0.4) continue;
      const sc = P.star[b > 0.94 ? 2 : b > 0.74 ? 1 : 0];
      const so = si << 2;
      out[so] = sc[0];
      out[so + 1] = sc[1];
      out[so + 2] = sc[2];
    }
  }
}
