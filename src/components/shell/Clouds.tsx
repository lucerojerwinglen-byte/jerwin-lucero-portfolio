"use client";

import { useEffect, useRef } from "react";
import { cloudField, paintField, TIERS, TILE } from "@/lib/shell/clouds";
import { DITHER_PX, reducedMotion } from "@/lib/shell/dither";

/**
 * The sea of dithered clouds at the foot of the page, plus the star field above it
 * (stars are CSS box-shadows and only show in dark mode).
 *
 * Each tier is drawn once into a canvas wide enough to cover the viewport plus one
 * tile, then driven by a single infinite Web Animation. Dark mode inverts the
 * canvases in CSS, so nothing is redrawn when the theme changes.
 */
export function Clouds() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = host.current;
    if (!box) return;
    const height = Math.round((0.55 * innerHeight) / DITHER_PX);
    if (height < 8) return;

    const animations = TIERS.map((tier, i) => {
      const canvas = box.children[i] as HTMLCanvasElement | undefined;
      if (!canvas) return null;

      const img = paintField(cloudField(height, tier), height, i === 0);
      canvas.width = TILE + Math.ceil(Math.max(innerWidth, screen.width) / DITHER_PX);
      canvas.height = height;
      canvas.style.width = `${DITHER_PX * canvas.width}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return null;
      for (let x = 0; x < canvas.width; x += TILE) ctx.putImageData(img, x, 0);

      if (reducedMotion()) return null;
      const travel = TILE * DITHER_PX; // one tile, so the loop is seamless
      return canvas.animate(
        { transform: ["translateX(0)", `translateX(-${travel}px)`] },
        { duration: (travel / tier.speed) * 1000, iterations: Infinity },
      );
    });

    return () => animations.forEach((a) => a?.cancel());
  }, []);

  return (
    <>
      <div className="sky-stars" aria-hidden="true" />
      <div ref={host} className="clouds" aria-hidden="true">
        {TIERS.map((_, i) => (
          <canvas key={i} />
        ))}
      </div>
    </>
  );
}
