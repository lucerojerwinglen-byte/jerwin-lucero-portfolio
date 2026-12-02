"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { OfferingKind } from "@/content/home/home";
import { svcArt } from "@/content/home/svc-art";

/*
 * "What I can build for you" as a rolodex (ADR 0031, his pick). Seven faces sit on a vertical wheel;
 * the front one is readable, the next and previous peek above and below. A click, the arrow
 * buttons, the arrow keys or the mouse wheel roll it one face. Nothing moves on its own.
 *
 * The wheel only takes the scroll while it can still turn: on the first face scrolling up, or on
 * the last face scrolling down, the page scrolls as normal, so it never traps anyone.
 */

type Item = { kind: OfferingKind; title: string; body: string };

const FACE_H = 112;

export function ServicesRolodex({ items }: { items: Item[] }) {
  const n = items.length;
  const ang = 360 / n;
  const radius = Math.ceil(FACE_H / 2 / Math.tan(Math.PI / n)) + 14;
  /** Counts every roll, so going from the last face to the first keeps turning the same way. */
  const [turn, setTurn] = useState(0);
  const at = ((turn % n) + n) % n;
  const stage = useRef<HTMLDivElement>(null);
  const atRef = useRef(at);
  const last = useRef(0);

  const roll = (d: number) => setTurn((t) => t + d);

  useEffect(() => {
    atRef.current = at;
  }, [at]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const d = e.deltaY > 0 ? 1 : -1;
      const cur = atRef.current;
      if ((d > 0 && cur === n - 1) || (d < 0 && cur === 0)) return; // let the page scroll on
      e.preventDefault();
      const now = Date.now();
      if (now - last.current < 420) return;
      last.current = now;
      setTurn((t) => t + d);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [n]);

  return (
    <div className="stack-v gap-16">
      <div className="section-head">
        <h2 className="label" id="services-h">
          What I can build for you
        </h2>
        <Link className="count underline" href="/services">
          Services →
        </Link>
      </div>
      <div
        className="rolo"
        role="group"
        aria-roledescription="carousel"
        aria-label="Services"
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowRight") {
            roll(1);
            e.preventDefault();
          }
          if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
            roll(-1);
            e.preventDefault();
          }
        }}
      >
        <div className="rolo-stage" ref={stage} onClick={() => roll(1)} tabIndex={0} aria-label="Roll to the next service">
          <div className="rolo-wheel" style={{ transform: `translateZ(${-radius}px) rotateX(${turn * ang}deg)` }}>
            {items.map((s, k) => (
              <article
                className={`rolo-face${k === at ? " is-front" : ""}`}
                key={s.title}
                style={{ transform: `rotateX(${-k * ang}deg) translateZ(${radius}px)`, height: FACE_H }}
                aria-hidden={k !== at}
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- dithered art: must not be resampled */}
                <img className="rolo-art art" src={`/images/art/svc-${svcArt(s.kind)}.png`} alt="" width={84} height={84} />
                <span className="rolo-text">
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </span>
              </article>
            ))}
          </div>
        </div>
        <div className="rolo-bar">
          <span className="rolo-count" aria-live="polite">
            {String(at + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <span className="rolo-hint">Click or scroll to roll</span>
          <span className="rolo-btns">
            <button type="button" className="icon-btn" aria-label="Previous service" onClick={() => roll(-1)}>
              <ChevronUp size={16} aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn" aria-label="Next service" onClick={() => roll(1)}>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          </span>
        </div>
      </div>
    </div>
  );
}
