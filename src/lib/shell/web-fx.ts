// The Thwip! web's drawing (ADR 0040, replacing the dithered web of ADR 0027): a fine two-fibre rope shot
// from the button's icon that flares into a narrow fan of fine threads where it lands. Smooth thin lines
// in the page's ink colour, drawn from maths: our own art, no Marvel logos, pictures or files.
// Browser-only (canvas). The shapes live in `web-shape.ts`.
//
//   shot      150 ms   a fast arc from the button to a spot on the page
//   the rope           lands slack, tightens with a damped bounce, then sways
//   the fan            opens over ~0.25 s: threads, sagging cross-threads, a bead at each knot
//   hold     ~3 s      then it retracts to the button and fades

import { FAN, makeWebShape, ROPE, type WebShape } from "./web-shape";

export const SHOT = 150;
const HOLD = 3000;
const FADE = 1000;
const MAX_WEBS = 4;

const clamp = (x: number, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const easeIn = (t: number) => t * t * t;

interface Pt {
  x: number;
  y: number;
}
interface Web {
  t0: number;
  A: Pt;
  T: Pt;
  hit: boolean;
  shape: WebShape;
}
interface RopePt extends Pt {
  nx: number;
  ny: number;
  tx: number;
  ty: number;
  u: number;
}

export interface WebFx {
  shoot: () => void;
  resize: () => void;
  destroy: () => void;
}

/** `button` is where the web starts; `onImpact` fires when the strand lands (sound). */
export function createWebFx(canvas: HTMLCanvasElement, button: () => HTMLElement | null, onImpact: () => void): WebFx {
  const ctx = canvas.getContext("2d")!;
  let W = 0;
  let H = 0;
  let dpr = 1;
  let raf = 0;
  const webs: Web[] = [];

  const root = document.documentElement;
  const css = (name: string) => getComputedStyle(root).getPropertyValue(name).trim() || "#111";

  const resize = () => {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
  };
  resize();

  const anchor = (): Pt => {
    const r = button()?.getBoundingClientRect();
    return r ? { x: r.left + r.width / 2, y: r.top + r.height / 2 } : { x: 60, y: H - 80 };
  };

  /** Somewhere on the page to the right of the sidebar, clear of the very edges and of the fan's room. */
  const target = (a: Pt): Pt => ({
    x: lerp(Math.min(a.x + 120, W * 0.5), W - FAN.length - 24, Math.random()),
    y: lerp(40 + FAN.length * 0.4, Math.max(160, H - 150), Math.random()),
  });

  /** The rope's centre line from the button to its head: a slack sag and a whip that dies away. */
  function ropePoints(A: Pt, head: Pt, sag: number, whip: number, s: number): RopePt[] {
    const dx = head.x - A.x;
    const dy = head.y - A.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const n = 80;
    const pts: RopePt[] = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n;
      const bell = 4 * u * (1 - u);
      const w = whip * bell * Math.sin(u * 13 - s * 38);
      pts.push({ x: A.x + dx * u + nx * w, y: A.y + dy * u + ny * w + sag * bell, nx, ny, tx: dx / len, ty: dy / len, u });
    }
    return pts;
  }

  const stroke = (pts: { x: number; y: number; u: number }[], upto: number) => {
    ctx.beginPath();
    let first = true;
    for (const p of pts) {
      if (p.u > upto) break;
      if (first) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
      first = false;
    }
    ctx.stroke();
  };
  const at = (pts: RopePt[], u: number) => pts[Math.min(pts.length - 1, Math.round(u * (pts.length - 1)))];

  function drawRope(shape: WebShape, pts: RopePt[], upto: number, length: number, fade: number) {
    // A soft body, then the braid: a few fibres twisting around each other.
    ctx.globalAlpha = 0.5 * (1 - fade * 0.5);
    ctx.lineWidth = ROPE.core * (1 - 0.3 * fade);
    stroke(pts, upto);
    ctx.globalAlpha = 0.95 * (1 - fade * 0.4);
    ctx.lineWidth = 0.6;
    for (let f = 0; f < ROPE.fibres; f++) {
      const phase = (f / ROPE.fibres) * Math.PI * 2;
      const fibre = pts.map((P) => {
        const o = ROPE.twist * Math.min(1, 0.35 + P.u * 6) * Math.sin((P.u * length) / ROPE.lambda * Math.PI * 2 + phase);
        return { x: P.x + P.nx * o, y: P.y + P.ny * o, u: P.u };
      });
      stroke(fibre, upto);
    }
    // Loose loops of fibre.
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.75 * (1 - fade);
    for (const lp of shape.loops) {
      if (lp.u > upto) continue;
      const P = at(pts, lp.u);
      ctx.beginPath();
      for (let i = 0; i <= 14; i++) {
        const v = i / 14;
        const h = lp.h * Math.pow(Math.sin(Math.PI * v), 1.4);
        const x = P.x + P.tx * lp.w * (v - 0.5) + P.nx * lp.side * h;
        const y = P.y + P.ty * lp.w * (v - 0.5) + P.ny * lp.side * h;
        if (i) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    // Short fuzz.
    ctx.lineWidth = 0.7;
    ctx.globalAlpha = 0.6 * (1 - fade);
    ctx.beginPath();
    for (const h of shape.hairs) {
      if (h.u > upto) continue;
      const P = at(pts, h.u);
      ctx.moveTo(P.x + P.nx * h.side * ROPE.twist * 0.6, P.y + P.ny * h.side * ROPE.twist * 0.6);
      ctx.lineTo(P.x + P.nx * h.side * (ROPE.twist + h.l) + P.tx * h.l * h.k * 3, P.y + P.ny * h.side * (ROPE.twist + h.l) + P.ty * h.l * h.k * 3);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  /** The fan: threads that leave along the rope's line and curve outward, joined by sagging cross-threads. */
  function drawFan(web: Web, s: number, fade: number, sway: number, ink: string) {
    const { T, shape } = web;
    const alpha = 1 - fade;
    const ends = shape.radials.map((r) => {
      const g = easeOut(clamp(s / 0.24 - r.delay * 4));
      const L = r.L * g;
      const cx = Math.cos(r.a);
      const cy = Math.sin(r.a);
      return {
        r,
        g,
        ex: T.x + cx * L,
        ey: T.y + cy * L + sway * g,
        mx: T.x + cx * L * 0.5 + -cy * L * r.bow * 0.5,
        my: T.y + cy * L * 0.5 + cx * L * r.bow * 0.5 + sway * g * 0.5,
      };
    });
    const pt = (e: (typeof ends)[number], t: number): Pt => ({
      x: (1 - t) * (1 - t) * T.x + 2 * (1 - t) * t * e.mx + t * t * e.ex,
      y: (1 - t) * (1 - t) * T.y + 2 * (1 - t) * t * e.my + t * t * e.ey,
    });
    for (const e of ends) {
      if (e.g <= 0) continue;
      ctx.globalAlpha = alpha * (e.r.main ? 0.95 : 0.7);
      ctx.lineWidth = e.r.main ? 0.7 : 0.5;
      ctx.beginPath();
      ctx.moveTo(T.x, T.y);
      ctx.quadraticCurveTo(e.mx, e.my, e.ex, e.ey);
      ctx.stroke();
    }
    for (let i = 0; i < FAN.rings; i++) {
      const rt = 0.26 + i * (0.7 / (FAN.rings - 1));
      ctx.lineWidth = 0.4;
      ctx.globalAlpha = alpha * 0.6;
      for (let k = 0; k < ends.length - 1; k++) {
        const a = ends[k];
        const b = ends[k + 1];
        if (a.g < rt || b.g < rt) continue;
        const p = pt(a, rt);
        const q = pt(b, rt);
        const mx = (p.x + q.x) / 2;
        const my = (p.y + q.y) / 2;
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.quadraticCurveTo(mx + (T.x - mx) * 0.22, my + (T.y - my) * 0.22, q.x, q.y); // sags toward the knot
        ctx.stroke();
      }
      ctx.fillStyle = ink;
      ctx.globalAlpha = alpha * 0.8;
      for (const e of ends) {
        if (e.g < rt) continue;
        const p = pt(e, rt);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 0.7, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
  }

  function frame(now: number) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    const ink = css("--ink");
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.shadowColor = `${ink}70`; // a faint halo, so thin white lines stay readable on a busy background
    ctx.shadowBlur = 1.5;

    for (let w = webs.length - 1; w >= 0; w--) {
      const web = webs[w];
      const t = now - web.t0;
      if (t >= SHOT + HOLD + FADE) {
        webs.splice(w, 1);
        continue;
      }
      const { A, T } = web;
      const head = t < SHOT ? easeIn(t / SHOT) : 1;
      const hp = { x: lerp(A.x, T.x, head), y: lerp(A.y, T.y, head) - (t < SHOT ? 22 * Math.sin(Math.PI * head) : 0) };
      const s = Math.max(0, (t - SHOT) / 1000);
      const sway = t > SHOT + 900 ? 1.4 * Math.sin(t / 430) * clamp((t - SHOT - 900) / 600) : 0;
      const sag = t < SHOT ? 8 : 16 * Math.exp(-3.2 * s) + 8 * Math.exp(-7.5 * s) * Math.cos(17 * s) + sway;
      const whip = t < SHOT ? 3 : 7 * Math.exp(-5 * s);
      const fade = clamp((t - SHOT - HOLD) / FADE);
      if (t >= SHOT && !web.hit) {
        web.hit = true;
        onImpact();
      }
      drawRope(web.shape, ropePoints(A, hp, sag, whip, s), 1 - fade, Math.hypot(hp.x - A.x, hp.y - A.y), fade);
      if (t >= SHOT) drawFan(web, s, fade, sway, ink);
    }
    ctx.shadowBlur = 0;
    raf = webs.length ? requestAnimationFrame(frame) : 0;
  }

  const run = () => {
    if (!raf) raf = requestAnimationFrame(frame);
  };

  return {
    shoot() {
      const A = anchor();
      const T = target(A);
      const shape = makeWebShape((Math.random() * 2 ** 31) | 0, Math.atan2(T.y - A.y, T.x - A.x));
      webs.push({ t0: performance.now(), A, T, hit: false, shape });
      if (webs.length > MAX_WEBS) webs.shift();
      run();
    },
    resize,
    destroy() {
      cancelAnimationFrame(raf);
      webs.length = 0;
    },
  };
}
