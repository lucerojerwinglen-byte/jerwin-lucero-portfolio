"use client";

import { useEffect, useRef } from "react";
import { bayerAt, reducedMotion } from "@/lib/shell/dither";

/*
 * A small pixel-art cover, drawn in the browser (round 4, ADR 0016): soft shapes on a canvas,
 * then the site's 4x4 Bayer dither at 3 px in the current text colour, so it follows the theme
 * with no image files. Same look as the Work covers. Redraws on resize and on theme switch.
 */

export type ArtKind = "app" | "web" | "tool" | "auto" | "ai" | "video" | "team";

type Ctx = CanvasRenderingContext2D;
const DOT = 3;

function box(c: Ctx, x: number, y: number, w: number, h: number, r: number) {
  c.beginPath();
  c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r);
  c.fill();
}
function star(c: Ctx, x: number, y: number, r: number, fill: string, turn = 0) {
  c.fillStyle = fill;
  c.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + turn;
    const d = i % 2 ? r * 0.28 : r;
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.fill();
}

/** 0..1 with soft ends, for moves that start and stop gently. */
const ease = (x: number) => 0.5 - Math.cos(Math.PI * Math.min(1, Math.max(0, x))) / 2;

/*
 * Each drawing is centred on (0, 0) in a 220 x 120 frame; brightness becomes dither density.
 * `t` is seconds since the hover began (round 5, ADR 0017); at t = 0 every drawing is its
 * resting picture, which is what shows when nothing plays.
 */
const DRAW: Record<ArtKind, (c: Ctx, t: number) => void> = {
  // The card on the screen swipes away and the next one slides in.
  app(c: Ctx, t: number) {
    c.fillStyle = "#999";
    box(c, -22, -34, 44, 68, 8);
    const k = (t % 2) / 2;
    const out = ease(k * 2.2);
    const back = ease((k - 0.55) * 3);
    c.save();
    c.beginPath();
    c.rect(-18, -30, 36, 60);
    c.clip();
    c.fillStyle = "#fff";
    c.translate(out * 40 - back * 40, 0);
    c.rotate(out * 0.4 * (1 - back));
    box(c, -16, -26, 32, 30, 4);
    c.restore();
    c.fillStyle = "#666";
    box(c, -16, 8, 32, 6, 2);
    box(c, -16, 18, 20, 6, 2);
  },
  // A headline types itself, then the button pulses.
  web(c: Ctx, t: number) {
    c.fillStyle = "#888";
    box(c, -50, -30, 100, 60, 6);
    c.fillStyle = "#ddd";
    box(c, -50, -30, 100, 10, 4);
    const k = t === 0 ? 0.5 : (t % 2.4) / 2.4;
    c.fillStyle = "#fff";
    box(c, -40, -12, 60 * Math.min(1, k * 1.8), 8, 2);
    c.fillStyle = "#555";
    box(c, -40, 2, 70, 5, 2);
    const p = k > 0.6 ? 1 + Math.sin((k - 0.6) * 20) * 0.12 : 1;
    c.fillStyle = "#fff";
    box(c, -40, 14, 26 * p, 9 * p, 3);
  },
  // Spreadsheet cells gather into four app tiles, then let go again.
  tool(c: Ctx, t: number) {
    const u = ((t % 3) / 3) * 2;
    const k = t === 0 ? 1 : ease(u > 1 ? 2 - u : u);
    c.strokeStyle = "#aaa";
    c.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      c.beginPath();
      c.moveTo(-70, -25 + i * 12);
      c.lineTo(-20, -25 + i * 12);
      c.stroke();
    }
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.moveTo(-70 + i * 16, -25);
      c.lineTo(-70 + i * 16, 23);
      c.stroke();
    }
    c.fillStyle = "#fff";
    [[0, 0], [24, 0], [0, 24], [24, 24]].forEach(([x, y], i) => {
      const s = 6 + 14 * Math.min(1, Math.max(0, k * 1.6 - i * 0.15));
      box(c, 14 + x + (20 - s) / 2, -24 + y + (20 - s) / 2, s, s, 5);
    });
  },
  // Rows flow in, bars grow and settle.
  auto(c: Ctx, t: number) {
    c.fillStyle = "#777";
    for (let i = 0; i < 4; i++) {
      const x = t === 0 ? 0 : (t * 22 + i * 9) % 30;
      box(c, -60 + x, -20 + i * 11, 34 - x * 0.6, 5, 2);
    }
    c.fillStyle = "#fff";
    [20, 34, 26, 46].forEach((v, i) => {
      const h = t === 0 ? v : v * (0.55 + 0.45 * (0.5 + 0.5 * Math.sin(t * 3 + i)));
      box(c, 2 + i * 14, 24 - h, 10, h, 2);
    });
  },
  // The sparkle turns and pulses; the small ones twinkle.
  ai(c: Ctx, t: number) {
    star(c, -6, 0, 28 * (1 + Math.sin(t * 4) * 0.08), "#fff", t * 0.6);
    star(c, 30, -20, t === 0 ? 10 : 10 * (0.7 + 0.3 * Math.abs(Math.sin(t * 3))), "#aaa");
    star(c, 26, 22, t === 0 ? 7 : 7 * (0.7 + 0.3 * Math.abs(Math.cos(t * 2.5))), "#777");
  },
  // The playhead runs along the timeline.
  video(c: Ctx, t: number) {
    c.fillStyle = "#777";
    for (let i = 0; i < 5; i++) box(c, -62 + i * 25, -26, 21, 21, 3);
    c.fillStyle = "#444";
    box(c, -62, 10, 124, 5, 2);
    const x = -62 + ((t * 40 + 72) % 124);
    c.fillStyle = "#bbb";
    box(c, -62, 10, x + 62, 5, 2);
    c.fillStyle = "#fff";
    box(c, x - 1, 4, 3, 16, 1);
    c.beginPath();
    c.moveTo(-8, -34);
    c.lineTo(14, -16);
    c.lineTo(-8, 2);
    c.fill();
  },
  // Three people; each bobs in turn, like a wave.
  team(c: Ctx, t: number) {
    ([[-34, "#888"], [34, "#888"], [0, "#fff"]] as const).forEach(([dx, fill], i) => {
      const y = -Math.max(0, Math.sin(t * 5 - i * 1.2)) * 6;
      c.fillStyle = fill;
      c.beginPath();
      c.arc(dx, -12 + y, 11, 0, Math.PI * 2);
      c.fill();
      c.beginPath();
      c.ellipse(dx, 22 + y * 0.4, 20, 16, 0, Math.PI, 0);
      c.fill();
    });
  },
};

function paint(canvas: HTMLCanvasElement, kind: ArtKind, t = 0) {
  const rect = canvas.parentElement?.getBoundingClientRect();
  if (!rect?.width) return;
  const w = Math.round(rect.width / DOT);
  const h = Math.round(rect.height / DOT);
  if (canvas.width !== w) canvas.width = w;
  if (canvas.height !== h) canvas.height = h;
  const c = canvas.getContext("2d", { willReadFrequently: true });
  if (!c) return;
  c.clearRect(0, 0, w, h);
  c.save();
  c.translate(w / 2, h / 2);
  const s = Math.max(0.55, Math.min(1.4, Math.min(w / 220, h / 120) * 1.05));
  c.scale(s, s);
  DRAW[kind](c, t);
  c.restore();
  const img = c.getImageData(0, 0, w, h);
  const px = img.data;
  const ink = (getComputedStyle(canvas).color.match(/\d+/g) ?? ["0", "0", "0"]).map(Number);
  for (let i = 0; i < w * h; i++) {
    const lum = (px[4 * i] / 255) * (px[4 * i + 3] / 255);
    const on = lum * 1.05 > bayerAt(i % w, Math.floor(i / w));
    px[4 * i] = ink[0];
    px[4 * i + 1] = ink[1];
    px[4 * i + 2] = ink[2];
    px[4 * i + 3] = on ? 255 : 0;
  }
  c.putImageData(img, 0, 0);
}

/**
 * `play` (round 5): while true the drawing moves at 12 frames a second, a pixel-art pace that
 * also keeps the work small; when it turns false the drawing settles back to its resting
 * picture. Under Reduce motion (the OS's or the site's own switch) it never moves.
 */
export function PixelArt({ kind, play = false }: { kind: ArtKind; play?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const draw = () => paint(canvas, kind);
    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas.parentElement!);
    // The theme switch flips html.dark: redraw in the new ink.
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => {
      ro.disconnect();
      mo.disconnect();
    };
  }, [kind]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !play || reducedMotion() || document.documentElement.dataset.motion === "reduce") return;
    let raf = 0;
    let last = 0;
    const t0 = performance.now();
    const loop = (now: number) => {
      if (now - last > 83) {
        paint(canvas, kind, (now - t0) / 1000);
        last = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      paint(canvas, kind);
    };
  }, [kind, play]);

  return <canvas ref={ref} className="pixel-art" aria-hidden="true" />;
}
