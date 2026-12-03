"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { playStep } from "@/lib/shell/sound";

/*
 * The project carousel (round 3, ADR 0015: the Carousel artboard). Four fanned cards; the front
 * one is live, the side ones bring themselves forward. Round 4 (ADR 0016): Ottie and Tambi are
 * off the cards, and the live apps show their own app icon on their brand colour.
 * Round 5 (ADR 0017, pick C "coverflow"): no arrows. The side cards turn back in 3D and fade;
 * drag or swipe sideways, click a side card, use a dot, or the arrow keys to move it.
 */

export interface CarouselCard {
  slug: string;
  title: string;
  text: string;
  status: string;
  shot: { src: string; alt: string; logo?: boolean; bg?: string };
  live?: string;
  repo?: string;
  note?: string;
}

/** Where a card sits, by its distance from the front one (0 front, 1 right, last left, others behind). */
const slot = (d: number, n: number) => (d === 0 ? "front" : d === 1 ? "right" : d === n - 1 ? "left" : "back");

export function Carousel({ cards }: { cards: CarouselCard[] }) {
  const [front, setFront] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const swipe = useRef<number | null>(null);
  // A drag that ends over a link must not open it.
  const dragged = useRef(false);
  const n = cards.length;

  const go = (i: number) => {
    const k = (i + n) % n;
    if (k === front) return;
    setFront(k);
    playStep(((i - front + n) % n) > n / 2 ? -1 : 1);
  };

  return (
    <div
      className="carousel"
      ref={box}
      role="region"
      aria-roledescription="carousel"
      aria-label="Headline projects"
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(front + 1);
        if (e.key === "ArrowLeft") go(front - 1);
      }}
      onPointerDown={(e) => {
        swipe.current = e.clientX;
        dragged.current = false;
      }}
      onPointerUp={(e) => {
        const dx = swipe.current === null ? 0 : e.clientX - swipe.current;
        swipe.current = null;
        if (Math.abs(dx) > 48) {
          dragged.current = true;
          go(front + (dx < 0 ? 1 : -1));
        }
      }}
      onPointerCancel={() => (swipe.current = null)}
      onClickCapture={(e) => {
        if (!dragged.current) return;
        dragged.current = false;
        e.preventDefault();
        e.stopPropagation();
      }}
    >
      <div className="carousel-stage">
        {cards.map((c, i) => {
          const pos = slot((i - front + n) % n, n);
          const isFront = pos === "front";
          return (
            <article
              key={c.slug}
              className={`cc cc-${pos}`}
              aria-roledescription="slide"
              aria-label={`${c.title}, ${i + 1} of ${n}`}
              aria-hidden={pos === "back" || undefined}
            >
              <div className="cc-body" inert={!isFront}>
                <span className={`cc-shot${c.shot.logo ? " cc-logo" : ""}`} style={c.shot.bg ? { background: c.shot.bg } : undefined}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- local screenshot or app icon, fixed box */}
                  <img src={c.shot.src} alt={c.shot.alt} loading="lazy" draggable={false} />
                </span>
                <span className="cc-text">
                  <span className="cc-top">
                    <span className="cc-title">{c.title}</span>
                    <span className={`cc-badge cc-${c.status.toLowerCase().replace(/\s/g, "-")}`}>
                      <i aria-hidden="true" />
                      {c.status}
                    </span>
                  </span>
                  <span className="cc-desc">{c.text}</span>
                  <span className="cc-links">
                    {c.live && (
                      <a href={c.live} target="_blank" rel="noreferrer">
                        Open ↗
                      </a>
                    )}
                    {c.repo && (
                      <a href={c.repo} target="_blank" rel="noreferrer">
                        GitHub ↗
                      </a>
                    )}
                    <Link href={`/projects/${c.slug}`}>Case study →</Link>
                    {c.note && <span className="cc-note">{c.note}</span>}
                  </span>
                </span>
              </div>
              {(pos === "left" || pos === "right") && (
                <button className="cc-pick" type="button" data-sound="own" onClick={() => go(i)} aria-label={`Show ${c.title}`} />
              )}
            </article>
          );
        })}
      </div>
      <div className="carousel-nav">
        <span className="cc-dots">
          {cards.map((c, i) => (
            <button
              key={c.slug}
              type="button"
              className={`cc-dot${i === front ? " on" : ""}`}
              data-sound="own"
              aria-label={`Show ${c.title}`}
              aria-current={i === front || undefined}
              onClick={() => go(i)}
            />
          ))}
        </span>
      </div>
      <p className="sr-only" aria-live="polite">
        Showing {cards[front].title}
      </p>
    </div>
  );
}
