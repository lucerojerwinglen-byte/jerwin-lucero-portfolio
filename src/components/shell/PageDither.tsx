"use client";

import { useLayoutEffect, useRef } from "react";
import { DITHER_MS, DITHER_PX, ditherThresholds, ease, reducedMotion } from "@/lib/shell/dither";

/** `#rrggbb` → [r, g, b], falling back to the light background. */
function rgb(hex: string): [number, number, number] {
  const m = hex.trim().match(/^#?([0-9a-f]{6})$/i);
  if (!m) return [252, 252, 251];
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/**
 * The first paint: a full-screen sheet in the page's own background colour that
 * dissolves away pixel by pixel, top first, over one second. Because it is the
 * background colour rather than a tint, nothing flashes — the page is simply
 * uncovered.
 *
 * Runs in a layout effect so the cover is in place before the browser paints. The
 * CSS carries a 2.5s failsafe that hides it even if this never runs.
 */
export function PageDither() {
  const ref = useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    if (reducedMotion()) {
      canvas.style.display = "none";
      return;
    }

    Object.assign(canvas.style, {
      display: "block",
      width: `${innerWidth}px`,
      height: `${innerHeight}px`,
      animation: "none",
    });
    const w = Math.ceil(innerWidth / DITHER_PX);
    const h = Math.ceil(innerHeight / DITHER_PX);
    canvas.width = w;
    canvas.height = h;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const [r, g, b] = rgb(getComputedStyle(document.documentElement).getPropertyValue("--bg"));
    const img = ctx.createImageData(w, h);
    const px = img.data;
    const thresholds = ditherThresholds(w, h);
    for (let i = 0; i < thresholds.length; i++) {
      px[4 * i] = r;
      px[4 * i + 1] = g;
      px[4 * i + 2] = b;
      px[4 * i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    canvas.style.background = "transparent";

    let frame = 0;
    const start = performance.now();
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / DITHER_MS);
      // 1.02 so the last pixels are certain to clear.
      const cut = 1.02 * ease(t);
      for (let i = 0; i < thresholds.length; i++) px[4 * i + 3] = thresholds[i] < cut ? 0 : 255;
      ctx.putImageData(img, 0, 0);
      if (t < 1) frame = requestAnimationFrame(step);
      else canvas.style.display = "none";
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={ref} className="dither-cover" aria-hidden="true" />;
}
