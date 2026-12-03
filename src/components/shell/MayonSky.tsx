"use client";

import { useEffect, useRef } from "react";
import { cloudField, paintField, TIERS, TILE } from "@/lib/shell/clouds";
import { CELL, renderCone } from "@/lib/shell/cone";
import { reducedMotion } from "@/lib/shell/dither";

/**
 * The background behind every page (ADR 0037): a still Mayon, drifting pixel clouds, and (in dark
 * mode) a few stars. A soft fade behind the reading column keeps text readable.
 *
 * Nothing is redrawn on a loop. The cone is painted once (again on resize or theme change); each
 * cloud tier is painted once and slid by a single Web Animation, which the browser runs off the main
 * thread; the stars are CSS. Dark mode inverts the clouds in CSS, so they are not repainted.
 * Under Reduce motion (system or the site's own setting) or in a hidden tab the clouds are paused.
 */
export function MayonSky() {
  const cone = useRef<HTMLCanvasElement>(null);
  const clouds = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = cone.current;
    const box = clouds.current;
    if (!canvas || !box) return;
    const root = document.documentElement;
    const night = () => root.classList.contains("dark");
    const animate = () =>
      !reducedMotion() && root.getAttribute("data-motion") !== "reduce" && document.visibilityState === "visible";

    let drifts: Animation[] = [];

    const drawCone = () => {
      const w = Math.ceil(innerWidth / CELL);
      const h = Math.ceil(innerHeight / CELL);
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      canvas.width = w;
      canvas.height = h;
      ctx.putImageData(new ImageData(renderCone(w, h, night(), innerWidth < 900) as Uint8ClampedArray<ArrayBuffer>, w, h), 0, 0);
    };

    const drawClouds = () => {
      drifts.forEach((a) => a.cancel());
      drifts = [];
      const height = Math.round((0.55 * innerHeight) / CELL);
      if (height < 8) return;
      TIERS.forEach((tier, i) => {
        const c = box.children[i] as HTMLCanvasElement | undefined;
        const ctx = c?.getContext("2d");
        if (!c || !ctx) return;
        const tile = paintField(cloudField(height, tier), height, i === 0);
        c.width = TILE + Math.ceil(Math.max(innerWidth, screen.width) / CELL);
        c.height = height;
        c.style.width = `${CELL * c.width}px`;
        c.style.height = `${CELL * height}px`;
        for (let x = 0; x < c.width; x += TILE) ctx.putImageData(tile, x, 0);
        const travel = TILE * CELL; // one tile, so the loop has no seam
        drifts.push(
          c.animate(
            { transform: ["translateX(0)", `translateX(-${travel}px)`] },
            { duration: (travel / tier.speed) * 1000, iterations: Infinity },
          ),
        );
      });
      sync();
    };

    const sync = () => drifts.forEach((a) => (animate() ? a.play() : a.pause()));

    drawCone();
    drawClouds();

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        drawCone();
        drawClouds();
      }, 200);
    };
    // Theme (.dark) and the site's Reduce motion setting (data-motion) both live on <html>.
    let wasNight = night();
    const watch = new MutationObserver(() => {
      if (night() !== wasNight) {
        wasNight = night();
        drawCone();
      }
      sync();
    });
    watch.observe(root, { attributes: true, attributeFilter: ["class", "data-motion"] });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);

    return () => {
      clearTimeout(resizeTimer);
      watch.disconnect();
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
      drifts.forEach((a) => a.cancel());
    };
  }, []);

  return (
    <>
      <canvas ref={cone} className="mayon" aria-hidden="true" />
      <div ref={clouds} className="sky-clouds" aria-hidden="true">
        {TIERS.map((_, i) => (
          <canvas key={i} />
        ))}
      </div>
      <div className="sky-stars" aria-hidden="true" />
      <div className="mayon-veil" aria-hidden="true" />
    </>
  );
}
