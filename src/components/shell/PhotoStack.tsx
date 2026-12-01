"use client";

import { useState } from "react";

/** Signed distance from the active card on a ring of `n`: 0 = front, ±1 = either side. */
export function ringOffset(i: number, active: number, n: number): number {
  let d = (((i - active) % n) + n) % n;
  if (d > n / 2) d -= n;
  return d;
}

/**
 * Photos fanned like a hand of cards. Click (or Enter/Space) to bring the next one
 * forward. Each card's place comes from two CSS variables: `--d` (signed offset)
 * and `--a` (its absolute value), so all the geometry lives in the stylesheet.
 *
 * A card that wraps from one end of the fan to the other would otherwise sweep
 * across the front; it fades out, jumps, and fades back in instead.
 */
export function PhotoStack({ photos }: { photos: { src: string; alt: string }[] }) {
  const n = photos.length;
  const [active, setActive] = useState(0);
  const [jumping, setJumping] = useState<number | null>(null);

  const next = () => {
    const to = (active + 1) % n;
    // The card whose offset changes by more than one step is the one wrapping around.
    const wrap = photos.findIndex((_, i) => Math.abs(ringOffset(i, to, n) - ringOffset(i, active, n)) > 1);
    setJumping(wrap >= 0 ? wrap : null);
    setActive(to);
    if (wrap >= 0) requestAnimationFrame(() => requestAnimationFrame(() => setJumping(null)));
  };

  return (
    <div className="photo-stack">
      <div className="photo-stack-cards">
        {photos.map((p, i) => {
          const d = ringOffset(i, active, n);
          const front = d === 0;
          return (
            <button
              type="button"
              key={p.src}
              className={`photo-card${jumping === i ? " is-jumping" : ""}`}
              style={{ ["--d" as string]: d, ["--a" as string]: Math.abs(d), zIndex: n - Math.abs(d) }}
              onClick={next}
              tabIndex={front ? 0 : -1}
              aria-hidden={!front}
              aria-label={front ? `${p.alt}. Show the next photo` : undefined}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- fixed-size card art */}
              <img src={p.src} alt="" draggable={false} />
            </button>
          );
        })}
      </div>
      <div className="photo-dots" aria-hidden="true">
        {photos.map((p, i) => (
          <span key={p.src} className={i === active ? "is-active" : undefined} />
        ))}
      </div>
      <p className="photo-hint">Click the photo for the next one</p>
    </div>
  );
}
