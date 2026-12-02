"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { reducedMotion } from "@/lib/shell/dither";

/** Text, rows and cards rise and fade in. */
const RISE = ".section-head, .row, .work-card, .link-card, .about-card, .about-path > *, .tl-job, .moment, .svc-card, .cert-group, .pj-cell, .guide, .ch-card, .belt";
/** Pictures dissolve in through the Bayer pattern, the same grain as the rest of the site. */
const PICS = ".work-cover, .svc-cover, .thumb-art, .link-art, .about-art";
/** Never touched: a sideways rail scrolls on its own, and folded or inert content is not on screen. */
const SKIP = ".rail, .fold, [inert], .sidebar, .mobile-bar";

/**
 * Scroll-to-reveal for every page (ADR 0029). Only things *below the fold* are touched: they are
 * hidden, then revealed once as they come into view. What is already on screen never flickers.
 *
 * Safe by construction: the hiding rules in shell.css sit under `html.rv`, which only this
 * component adds, so without JavaScript everything is visible. It uses data attributes rather than
 * classes so React re-rendering an element can't wipe the state, and it does nothing at all for a
 * visitor who asked for reduced motion.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const still = () => reducedMotion() || root.getAttribute("data-motion") === "reduce";
    if (still() || typeof IntersectionObserver === "undefined") return;

    root.classList.add("rv");
    const io = new IntersectionObserver(
      (entries) => {
        entries
          .filter((e) => e.isIntersecting)
          .forEach((e, i) => {
            const el = e.target as HTMLElement;
            el.style.setProperty("--rv-d", `${Math.min(i, 5) * 70}ms`);
            el.setAttribute("data-rv-in", "");
            io.unobserve(el); // each thing animates once
          });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    const seen = new WeakSet<Element>();
    const scan = () => {
      for (const el of document.querySelectorAll<HTMLElement>(`${RISE}, ${PICS}`)) {
        if (seen.has(el) || el.closest(SKIP)) continue;
        seen.add(el);
        // On screen already: leave it alone, so nothing flashes.
        if (el.getBoundingClientRect().top < window.innerHeight) continue;
        el.setAttribute("data-rv", el.matches(PICS) ? "pic" : "rise");
        io.observe(el);
      }
    };
    scan();
    // Content that arrives later (a streamed section) is picked up too.
    let frame = 0;
    const watch = new MutationObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(scan);
    });
    watch.observe(document.querySelector(".column") ?? document.body, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      io.disconnect();
      root.classList.remove("rv");
      // Leave nothing hidden behind: a page change must not strand an element at opacity 0.
      for (const el of document.querySelectorAll("[data-rv]")) el.removeAttribute("data-rv");
    };
  }, [pathname]);

  return null;
}
