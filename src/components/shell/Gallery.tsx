"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

/**
 * Screenshots in a scroll-snap strip: swipe or scroll on touch, arrow buttons with a
 * counter everywhere. The counter follows the scroll position, so it stays right
 * however the strip was moved.
 */
export function Gallery({ shots, note }: { shots: { src: string; alt: string }[]; note?: string }) {
  const strip = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const el = strip.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);

  const go = (to: number) => {
    const el = strip.current;
    if (!el) return;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ left: to * el.clientWidth, behavior: smooth ? "smooth" : "instant" });
  };

  return (
    <div className="gallery">
      <div className="carousel" ref={strip} tabIndex={0} aria-label="Screenshots" role="region">
        {shots.map((s) => (
          // eslint-disable-next-line @next/next/no-img-element -- local screenshots at their natural ratio
          <img className="shot" src={s.src} alt={s.alt} key={s.src} loading="lazy" />
        ))}
      </div>
      {shots.length > 1 && (
        <div className="carousel-nav">
          <span className="count">
            {index + 1} / {shots.length}
          </span>
          <button
            type="button"
            className="foot-btn"
            aria-label="Previous screenshot"
            disabled={index === 0}
            onClick={() => go(index - 1)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="foot-btn"
            aria-label="Next screenshot"
            disabled={index === shots.length - 1}
            onClick={() => go(index + 1)}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
      )}
      {note && <p className="shot-note">{note}</p>}
    </div>
  );
}
