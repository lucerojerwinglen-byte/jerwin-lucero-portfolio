"use client";

import { useEffect, useRef } from "react";
import { CELL, mayonPalette, mayonScene, renderMayon } from "@/lib/shell/mayon";
import { reducedMotion } from "@/lib/shell/dither";

/** About 14 frames a second: enough for drifting clouds, light on the CPU. */
const FRAME_MS = 70;

/**
 * Mayon over a sea of clouds, behind every page (ticket 27). One canvas pixel per CELL px,
 * upscaled without smoothing. A soft fade behind the reading column keeps text readable.
 *
 * Stands still (one frame) under Reduce motion, from the system or the site's own setting;
 * stops drawing while the tab is hidden; repaints when the theme class on <html> changes.
 */
export function MayonSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const root = document.documentElement;

    let scene = mayonScene(1, 1);
    let img = ctx.createImageData(1, 1);
    let palette = mayonPalette(root.classList.contains("dark"));
    let raf = 0;
    let last = 0;
    const t0 = performance.now();

    const still = () => reducedMotion() || root.getAttribute("data-motion") === "reduce";
    const draw = (now: number) => {
      renderMayon(img.data, scene, palette, still() ? 0 : (now - t0) / 1000);
      ctx.putImageData(img, 0, 0);
    };
    const size = () => {
      const w = Math.ceil(innerWidth / CELL);
      const h = Math.ceil(innerHeight / CELL);
      canvas.width = w;
      canvas.height = h;
      scene = mayonScene(w, h);
      img = ctx.createImageData(w, h);
    };
    const loop = (now: number) => {
      if (now - last > FRAME_MS) {
        last = now;
        draw(now);
      }
      raf = requestAnimationFrame(loop);
    };
    // Animate only when motion is allowed and the tab is visible; otherwise hold one frame.
    const run = () => {
      cancelAnimationFrame(raf);
      draw(performance.now());
      if (!still() && document.visibilityState === "visible") raf = requestAnimationFrame(loop);
    };

    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        size();
        draw(performance.now());
      }, 120);
    };
    // Theme (.dark) and the site's Reduce motion setting (data-motion) both live on <html>.
    const watch = new MutationObserver(() => {
      palette = mayonPalette(root.classList.contains("dark"));
      run();
    });
    watch.observe(root, { attributes: true, attributeFilter: ["class", "data-motion"] });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    size();
    run();
    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", run);
    motion.addEventListener("change", run);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      watch.disconnect();
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", run);
      motion.removeEventListener("change", run);
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className="mayon" aria-hidden="true" />
      <div className="mayon-veil" aria-hidden="true" />
    </>
  );
}
