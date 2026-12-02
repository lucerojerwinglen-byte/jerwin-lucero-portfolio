// The Spider-Man poke's drawing (ADR 0027): a web shot from the button, the spider-sense tingle,
// and the little dithered web inside the button. Our own art, drawn from maths: no Marvel logos,
// pictures or files. Browser-only (canvas); the timing and the dissolve are the parts that matter.
//
//   shot      150 ms   a fast arc from the button to a spot on the page
//   impact             spokes first, then sagging rings; a few specks fly off
//   the rope           lands slack, tightens with a damped bounce, then sways
//   hold     ~3 s      then it dissolves from the far end back to the button, through Bayer

import { BAYER } from "./dither";

export const SHOT = 150;
const SETTLE = 950;
const HOLD = 3000;
const FADE = 1000;
const CELL = 3; // the site's grain: 3px blocks
const MAX_WEBS = 4;
const SENSE_MS = 700;

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;
const bay = (cx: number, cy: number) => BAYER[(((cy % 4) + 4) % 4) * 4 + (((cx % 4) + 4) % 4)] / 16;

interface Pt {
  x: number;
  y: number;
}
interface Web {
  t0: number;
  A: Pt;
  T: Pt;
  hit: boolean;
}
interface Speck extends Pt {
  vx: number;
  vy: number;
  t0: number;
}
interface Cell {
  cx: number;
  cy: number;
  red: boolean;
  /** 0 at the button, 1 at the far end: the web dissolves from the far end back. */
  u: number;
}

export interface WebFx {
  shoot: () => void;
  sense: () => void;
  resize: () => void;
  destroy: () => void;
}

/** `button` is where the web starts; `onImpact` fires when the strand lands (sound, the counter). */
export function createWebFx(canvas: HTMLCanvasElement, button: () => HTMLElement | null, onImpact: () => void): WebFx {
  const ctx = canvas.getContext("2d")!;
  let W = 0;
  let H = 0;
  let raf = 0;
  const webs: Web[] = [];
  let specks: Speck[] = [];
  let senseAt: number | null = null;

  const root = document.documentElement;
  const css = (name: string) => getComputedStyle(root).getPropertyValue(name).trim() || "#111";

  const resize = () => {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  };
  resize();

  const anchor = () => {
    const r = button()?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + 6, w: r.width, cy: r.top + r.height / 2 } : { x: 60, y: H - 80, w: 80, cy: H - 60 };
  };

  /** Somewhere on the page to the right of the sidebar, clear of the very edges. */
  const target = (a: Pt): Pt => ({
    x: lerp(Math.min(a.x + 120, W * 0.5), W - 56, Math.random()),
    y: lerp(40, Math.max(120, H - 150), Math.random()),
  });

  const cells = new Map<string, Cell>();
  const put = (x: number, y: number, red: boolean, u: number) => {
    const cx = Math.round(x / CELL);
    const cy = Math.round(y / CELL);
    const k = `${cx},${cy}`;
    if (!cells.has(k)) cells.set(k, { cx, cy, red, u });
  };

  function splat(T: Pt, s: number) {
    const rayLen = 26 * easeOut(clamp(s / 0.14));
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      for (let r = 3; r <= rayLen; r += CELL) put(T.x + Math.cos(a) * r, T.y + Math.sin(a) * r, false, 1);
    }
    [9, 17, 25].forEach((R, i) => {
      const sweep = easeOut(clamp((s - (0.06 + i * 0.07)) / 0.16));
      if (sweep <= 0) return;
      const n = Math.round(R * 1.5);
      for (let q = 0; q <= n * sweep; q++) {
        const a = (q / n) * Math.PI * 2;
        const u = (a % (Math.PI / 4)) / (Math.PI / 4);
        const rr = R * (1 - 0.15 * Math.sin(Math.PI * u)); // each ring sags between its spokes
        put(T.x + Math.cos(a) * rr, T.y + Math.sin(a) * rr, false, 1);
      }
    });
    put(T.x, T.y, true, 1);
    put(T.x + CELL, T.y, true, 1);
  }

  function frame(now: number) {
    ctx.clearRect(0, 0, W, H);
    cells.clear();
    let alive = false;
    const ink = css("--ink");
    const red = css("--web");

    for (let w = webs.length - 1; w >= 0; w--) {
      const web = webs[w];
      const t = now - web.t0;
      if (t >= SHOT + HOLD + FADE) {
        webs.splice(w, 1);
        continue;
      }
      alive = true;
      const { A, T } = web;
      const head = t < SHOT ? easeIn(t / SHOT) : 1;
      const hx = lerp(A.x, T.x, head);
      const hy = lerp(A.y, T.y, head) - (t < SHOT ? 22 * Math.sin(Math.PI * head) : 0);
      const s = Math.max(0, (t - SHOT) / 1000);
      const slack = t < SHOT ? 2 : 14 * Math.exp(-3.2 * s) + 10 * Math.exp(-7.5 * s) * Math.cos(17 * s);
      const sway = t > SHOT + SETTLE ? 1.1 * Math.sin(t / 430) * clamp((t - SHOT - SETTLE) / 600) : 0;
      const len = Math.hypot(hx - A.x, hy - A.y);
      const n = Math.max(8, Math.round(len / 1.6));
      for (let i = 0; i <= n; i++) {
        const u = i / n;
        put(lerp(A.x, hx, u), lerp(A.y, hy, u) + (slack + sway) * 4 * u * (1 - u), false, u);
      }
      if (t >= SHOT) {
        if (!web.hit) {
          web.hit = true;
          onImpact();
          for (let k = 0; k < 7; k++) {
            const a = Math.random() * Math.PI * 2;
            const v = 60 + Math.random() * 80;
            specks.push({ x: T.x, y: T.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 20, t0: now });
          }
        }
        splat(T, s);
      }
      // The dissolve: each block dies when the fade passes its Bayer threshold, far end first.
      const fadeP = clamp((t - SHOT - HOLD) / FADE);
      for (const q of cells.values()) {
        if (fadeP < 0.55 * bay(q.cx, q.cy) + 0.45 * (1 - q.u)) {
          ctx.fillStyle = q.red ? red : ink;
          ctx.fillRect(q.cx * CELL, q.cy * CELL, CELL, CELL);
        }
      }
      cells.clear(); // the next web draws its own, so their dissolves stay separate
    }

    ctx.fillStyle = ink;
    for (let i = specks.length - 1; i >= 0; i--) {
      const p = specks[i];
      const dt = (now - p.t0) / 1000;
      if (dt > 0.45) {
        specks.splice(i, 1);
        continue;
      }
      alive = true;
      const f = 1 - Math.exp(-6 * dt);
      ctx.globalAlpha = 1 - dt / 0.45;
      ctx.fillRect(Math.round((p.x + (p.vx * f) / 6) / CELL) * CELL, Math.round((p.y + (p.vy * f) / 6 + 60 * dt * dt) / CELL) * CELL, CELL, CELL);
      ctx.globalAlpha = 1;
    }

    if (senseAt !== null) {
      const t = (now - senseAt) / SENSE_MS;
      if (t >= 1) senseAt = null;
      else {
        alive = true;
        sense(t, red);
      }
    }
    raf = alive ? requestAnimationFrame(frame) : 0;
  }

  /** Spider-sense: two quick tingle strokes over the button, and one swell of dithered red at the screen edge. */
  function sense(t: number, red: string) {
    const a = anchor();
    ctx.fillStyle = red;
    for (const [b0, b1] of [[0, 0.34], [0.3, 0.64]]) {
      const p = clamp((t - b0) / (b1 - b0));
      if (p <= 0 || p >= 1) continue;
      ctx.globalAlpha = 1 - p * p;
      for (const [deg, L] of [[-150, 13], [-120, 17], [-90, 20], [-60, 17], [-30, 13]]) {
        const rad = (deg * Math.PI) / 180;
        const r0 = a.w * 0.38 + 8 + p * 6;
        for (let d = 0; d < L * easeOut(Math.min(1, p * 1.4)); d += CELL) {
          ctx.fillRect(Math.round((a.x + Math.cos(rad) * (r0 + d)) / CELL) * CELL, Math.round((a.cy + Math.sin(rad) * (r0 + d)) / CELL) * CELL, CELL, CELL);
        }
      }
    }
    ctx.globalAlpha = 1;
    const swell = Math.sin(Math.PI * clamp(t / 0.9));
    const E = 30;
    const paint = (x: number, y: number) => {
      const d = Math.min(x, y, W - x, H - y);
      if (d < E && Math.pow(1 - d / E, 1.4) * swell * 0.5 > bay((x / CELL) | 0, (y / CELL) | 0)) ctx.fillRect(x, y, CELL, CELL);
    };
    for (let y = 0; y < H; y += CELL) {
      if (y < E || y > H - E) for (let x = 0; x < W; x += CELL) paint(x, y);
      else {
        for (let x = 0; x < E; x += CELL) paint(x, y);
        for (let x = W - E; x < W; x += CELL) paint(x, y);
      }
    }
  }

  const run = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  return {
    shoot() {
      const a = anchor();
      const A = { x: a.x, y: a.y };
      webs.push({ t0: performance.now(), A, T: target(A), hit: false });
      if (webs.length > MAX_WEBS) webs.shift();
      run();
    },
    sense() {
      senseAt = performance.now();
      run();
    },
    resize,
    destroy() {
      cancelAnimationFrame(raf);
      webs.length = 0;
      specks = [];
    },
  };
}

/** The small dithered web that sits in the button, in the button's own text colour. */
export function drawWebGlyph(canvas: HTMLCanvasElement, color: string) {
  const S = 20;
  canvas.width = S;
  canvas.height = S;
  const scratch = document.createElement("canvas");
  scratch.width = S;
  scratch.height = S;
  const g = scratch.getContext("2d")!;
  const c = S / 2;
  g.strokeStyle = "rgba(0,0,0,.9)";
  g.lineWidth = 1.2;
  for (let k = 0; k < 8; k++) {
    const a = (k * Math.PI) / 4;
    g.beginPath();
    g.moveTo(c, c);
    g.lineTo(c + Math.cos(a) * 9.5, c + Math.sin(a) * 9.5);
    g.stroke();
  }
  for (const r of [4, 7.5]) {
    g.beginPath();
    for (let k = 0; k <= 64; k++) {
      const a = (k / 64) * Math.PI * 2;
      const s = (a % (Math.PI / 4)) / (Math.PI / 4);
      const rr = r * (1 - 0.16 * Math.sin(Math.PI * s));
      const x = c + Math.cos(a) * rr;
      const y = c + Math.sin(a) * rr;
      if (k) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  }
  const d = g.getImageData(0, 0, S, S).data;
  const out = canvas.getContext("2d")!;
  out.fillStyle = color;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] / 255 > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16) out.fillRect(x, y, 1, 1);
}
