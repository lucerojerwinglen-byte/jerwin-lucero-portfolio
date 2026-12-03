"use client";

import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { playStep } from "@/lib/shell/sound";

export type Shot = { src: string; alt: string; bg?: string; logo?: boolean };

/**
 * Screenshots as a small deck (round 5): the front one is big and centred, the next peeks out at the
 * side and can be clicked. Arrows sit on the picture, dots below, the arrow keys and a swipe work,
 * and nothing scrolls, so it fits inside the pop-up. Every move plays a step.
 */
export function Gallery({ shots }: { shots: Shot[] }) {
  const [at, setAt] = useState(0);
  const drag = useRef<number | null>(null);
  const n = shots.length;

  const go = (to: number) => {
    const next = Math.min(n - 1, Math.max(0, to));
    if (next === at) return;
    playStep(next > at ? 1 : -1);
    setAt(next);
  };

  return (
    <div
      className="gal"
      role="group"
      aria-roledescription="carousel"
      aria-label="Screenshots"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(at + 1);
        if (e.key === "ArrowLeft") go(at - 1);
      }}
      onPointerDown={(e) => (drag.current = e.clientX)}
      onPointerUp={(e) => {
        if (drag.current !== null && Math.abs(e.clientX - drag.current) > 40) go(at + (e.clientX < drag.current ? 1 : -1));
        drag.current = null;
      }}
    >
      <div className="gal-stage">
        {shots.map((s, i) => {
          const d = i - at;
          return (
            // eslint-disable-next-line @next/next/no-img-element -- local screenshots at their natural ratio
            <img
              key={s.src}
              className={`gal-shot${d === 0 ? " is-front" : ""}${s.logo ? " is-logo" : ""}`}
              src={s.src}
              alt={s.alt}
              draggable={false}
              aria-hidden={d !== 0}
              style={{
                background: s.bg,
                translate: `${d * 58}% 0`,
                scale: d === 0 ? 1 : 0.8,
                opacity: Math.abs(d) > 1 ? 0 : d === 0 ? 1 : 0.5,
                zIndex: 5 - Math.abs(d),
              }}
              onClick={() => d !== 0 && go(i)}
            />
          );
        })}
        {n > 1 && (
          <>
            <button type="button" className="gal-btn prev" data-sound="own" aria-label="Previous screenshot" disabled={at === 0} onClick={() => go(at - 1)}>
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button type="button" className="gal-btn next" data-sound="own" aria-label="Next screenshot" disabled={at === n - 1} onClick={() => go(at + 1)}>
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
      {n > 1 && (
        <div className="gal-dots">
          {shots.map((s, i) => (
            <button key={s.src} type="button" data-sound="own" className={i === at ? "on" : ""} aria-label={`Screenshot ${i + 1} of ${n}`} aria-current={i === at} onClick={() => go(i)} />
          ))}
        </div>
      )}
    </div>
  );
}
