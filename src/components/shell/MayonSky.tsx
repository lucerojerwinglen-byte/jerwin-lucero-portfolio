"use client";

import { useEffect, useRef } from "react";
import { reducedMotion } from "@/lib/shell/dither";
import { createSkyPainter, skySize } from "@/lib/shell/sky-painter";
import type { SkyMessage } from "@/lib/shell/mayon.worker";

/**
 * Mayon over a sea of clouds, behind every page (ADR 0009). One canvas pixel per CELL px,
 * upscaled without smoothing. A soft fade behind the reading column keeps text readable.
 *
 * The drawing runs in a Web Worker on an OffscreenCanvas (ADR 0032): on the page's own thread it
 * cost ~30% of every second, which made scrolling and hover stutter. Browsers without
 * OffscreenCanvas fall back to drawing on the main thread, as before.
 *
 * Stands still (one frame) under Reduce motion, from the system or the site's own setting;
 * stops drawing while the tab is hidden; repaints when the theme class on <html> changes.
 */
export function MayonSky() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const root = document.documentElement;
    // Made here, not in JSX: transferring a canvas to a worker is one-way, and React may run this
    // effect twice in development. A fresh canvas each time keeps both runs valid.
    const canvas = document.createElement("canvas");
    canvas.className = "mayon";
    canvas.setAttribute("aria-hidden", "true");
    el.appendChild(canvas);

    const night = () => root.classList.contains("dark");
    const animate = () =>
      !reducedMotion() && root.getAttribute("data-motion") !== "reduce" && document.visibilityState === "visible";
    const size = () => skySize(innerWidth, innerHeight);

    let worker: Worker | null = null;
    let painter: ReturnType<typeof createSkyPainter> | null = null;
    const [w, h] = size();

    if (typeof OffscreenCanvas !== "undefined" && "transferControlToOffscreen" in canvas) {
      worker = new Worker(new URL("../../lib/shell/mayon.worker.ts", import.meta.url));
      const off = canvas.transferControlToOffscreen();
      const msg = (m: SkyMessage, t?: Transferable[]) => worker?.postMessage(m, t ?? []);
      msg({ type: "init", canvas: off, w, h, night: night(), animate: animate() }, [off]);
    } else {
      const ctx = canvas.getContext("2d");
      if (ctx) {
        canvas.width = w;
        canvas.height = h;
        painter = createSkyPainter(ctx);
        painter.setNight(night());
        painter.resize(w, h);
        painter.setMotion(animate());
      }
    }

    const sendMotion = () => {
      if (worker) worker.postMessage({ type: "motion", animate: animate() } satisfies SkyMessage);
      else painter?.setMotion(animate());
    };
    let resizeTimer = 0;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        const [nw, nh] = size();
        if (worker) worker.postMessage({ type: "resize", w: nw, h: nh } satisfies SkyMessage);
        else if (painter) {
          canvas.width = nw;
          canvas.height = nh;
          painter.resize(nw, nh);
        }
      }, 120);
    };
    // Theme (.dark) and the site's Reduce motion setting (data-motion) both live on <html>.
    const watch = new MutationObserver(() => {
      if (worker) worker.postMessage({ type: "night", night: night() } satisfies SkyMessage);
      else painter?.setNight(night());
      sendMotion();
    });
    watch.observe(root, { attributes: true, attributeFilter: ["class", "data-motion"] });
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", sendMotion);
    motion.addEventListener("change", sendMotion);

    return () => {
      clearTimeout(resizeTimer);
      watch.disconnect();
      removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", sendMotion);
      motion.removeEventListener("change", sendMotion);
      worker?.terminate();
      painter?.dispose();
      canvas.remove();
    };
  }, []);

  return (
    <>
      <div ref={host} style={{ display: "contents" }} />
      <div className="mayon-veil" aria-hidden="true" />
    </>
  );
}
