"use client";

import { useEffect, useRef } from "react";
import { bayerAt, DITHER_PX, reducedMotion } from "@/lib/shell/dither";
import type { ArtKind } from "@/content/home/pages";

/** Three inks, dark to light; the lightest level is left blank (the card shows through). */
const LEVELS = [17, 90, 170];

/** Brightness 0..1 of each pattern at (u, v) in 0..1, at time t. Dark = more ink. */
const PATTERNS: Record<ArtKind, (u: number, v: number, t: number, aspect: number) => number> = {
  // Layered sine swells rolling to the right.
  waves: (u, v, t) => {
    const y = v * 2 - 1;
    const s = Math.sin(u * 9 - t * 1.6) * 0.18 + Math.sin(u * 4 + t * 0.9) * 0.12;
    return Math.min(1, Math.abs(y - s) * 2.2);
  },
  // A dot circling a soft core.
  orbit: (u, v, t, a) => {
    const x = (u - 0.5) * a;
    const y = v - 0.5;
    const core = Math.hypot(x, y) / 0.42;
    const ox = Math.cos(t * 1.4) * 0.6;
    const oy = Math.sin(t * 1.4) * 0.28;
    const dot = Math.hypot(x - ox, y - oy) / 0.12;
    return Math.min(core, dot, 1);
  },
  // A floor grid scrolling toward you.
  grid: (u, v, t) => {
    const depth = 1 / Math.max(0.08, v);
    const gx = Math.abs(((u - 0.5) * depth * 3) % 1);
    const gz = Math.abs((depth + t * 0.8) % 1);
    const line = Math.min(gx, 1 - gx, gz, 1 - gz) * 6;
    return Math.min(1, line + (1 - v) * 0.9);
  },
  // Rings spreading out from the centre.
  rings: (u, v, t, a) => {
    const r = Math.hypot((u - 0.5) * a, v - 0.5);
    return 0.5 + 0.5 * Math.cos(r * 26 - t * 2.4) * Math.min(1, 1.2 - r);
  },
};

function draw(canvas: HTMLCanvasElement, kind: ArtKind, t: number) {
  const box = canvas.parentElement!;
  const w = Math.max(1, Math.ceil(box.clientWidth / DITHER_PX));
  const h = Math.max(1, Math.ceil(box.clientHeight / DITHER_PX));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
    canvas.style.width = `${w * DITHER_PX}px`;
    canvas.style.height = `${h * DITHER_PX}px`;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const img = ctx.createImageData(w, h);
  const px = img.data;
  const f = PATTERNS[kind];
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const level = Math.min(3, Math.floor(f(x / w, y / h, t, w / h) * 3 + bayerAt(x, y)));
      if (level < 3) px[4 * i] = px[4 * i + 1] = px[4 * i + 2] = LEVELS[level];
      px[4 * i + 3] = level < 3 ? 255 : 0;
    }
  ctx.putImageData(img, 0, 0);
}

/**
 * The dithered header of a service card. Still until you point at the card; then it
 * eases into motion over a quarter-second, and eases back to rest when you leave.
 */
export function ServiceArt({ kind }: { kind: ArtKind }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const card = canvas.closest(".service") ?? canvas;
    let t = 0;
    let speed = 0;
    let hovered = false;
    let last = 0;
    let frame = 0;

    const render = () => draw(canvas, kind, t);
    const ro = new ResizeObserver(render);
    ro.observe(canvas.parentElement!);
    render();
    if (reducedMotion()) return () => ro.disconnect();

    const step = (now: number) => {
      const dt = Math.min(now - last, 100) / 1000;
      last = now;
      speed += ((hovered ? 1 : 0) - speed) * Math.min(1, dt / 0.25);
      if (!hovered && speed < 0.01) speed = 0;
      t += dt * speed;
      render();
      frame = hovered || speed ? requestAnimationFrame(step) : 0;
    };
    const enter = () => {
      hovered = true;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(step);
      }
    };
    const leave = () => (hovered = false);
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(frame);
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
    };
  }, [kind]);

  return (
    <div className="service-art" aria-hidden="true">
      <canvas ref={ref} />
    </div>
  );
}
