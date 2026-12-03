"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { OfferingKind } from "@/content/home/home";
import { svcArt } from "@/content/home/svc-art";
import { playStep } from "@/lib/shell/sound";

/*
 * "What I can build for you" as Glide & snap (round 5, his pick; replaces the wheel rolodex of ADR 0031).
 * The seven services sit in a plain scrolling box that snaps one face at a time. Each face leans and
 * shrinks as it leaves the middle. Because it is native scrolling, the wheel, touch, keys and
 * trackpad all work, and at the first or last face the page scrolls on by itself: nothing traps anyone.
 * The count, hint and arrows sit on top.
 */

type Item = { kind: OfferingKind; title: string; body: string };

const STEP = 120; // a face (112) plus its gap (8); must match .rolo-snap in shell.css

export function ServicesRolodex({ items }: { items: Item[] }) {
  const n = items.length;
  const [at, setAt] = useState(0);
  const box = useRef<HTMLDivElement>(null);
  const faces = useRef<(HTMLElement | null)[]>([]);
  const atRef = useRef(0);

  /** Leans each face by how far it sits from the middle. Runs from the scroll event only. */
  const lay = () => {
    const el = box.current;
    if (!el) return;
    const pos = el.scrollTop / STEP;
    faces.current.forEach((f, k) => {
      if (!f) return;
      const d = k - pos;
      const a = Math.abs(d);
      f.style.transform = `perspective(800px) rotateX(${-d * 30}deg) scale(${1 - Math.min(a, 3) * 0.07})`;
      f.style.opacity = String(a > 2.3 ? 0 : Math.max(0, 1 - a * 0.42));
      f.style.pointerEvents = a < 0.6 ? "auto" : "none";
    });
    const now = Math.min(n - 1, Math.max(0, Math.round(pos)));
    if (now !== atRef.current) {
      playStep(now > atRef.current ? 1 : -1);
      atRef.current = now;
      setAt(now);
    }
  };

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(lay);
    };
    lay();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- lay only reads refs
  }, [n]);

  const go = (k: number) => box.current?.scrollTo({ top: Math.min(n - 1, Math.max(0, k)) * STEP, behavior: "smooth" });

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
      <div className="rolo" role="group" aria-roledescription="carousel" aria-label="Services">
        <div className="rolo-bar">
          <span className="rolo-count" aria-live="polite">
            {String(at + 1).padStart(2, "0")} / {String(n).padStart(2, "0")}
          </span>
          <span className="rolo-hint">Click or scroll to roll</span>
          <span className="rolo-btns">
            <button type="button" className="icon-btn" aria-label="Previous service" data-sound="own" onClick={() => go(at - 1)}>
              <ChevronUp size={16} aria-hidden="true" />
            </button>
            <button type="button" className="icon-btn" aria-label="Next service" data-sound="own" onClick={() => go(at + 1)}>
              <ChevronDown size={16} aria-hidden="true" />
            </button>
          </span>
        </div>
        <div
          className="rolo-snap"
          ref={box}
          tabIndex={0}
          aria-label="Services, scroll to roll"
          onKeyDown={(e) => {
            if (e.key === "ArrowDown") {
              if (at < n - 1) {
                go(at + 1);
                e.preventDefault();
              }
            } else if (e.key === "ArrowUp" && at > 0) {
              go(at - 1);
              e.preventDefault();
            }
          }}
        >
          {items.map((s, k) => (
            <div className="rolo-slot" key={s.title} onClick={() => go(k)}>
              <article className={`rolo-face${k === at ? " is-front" : ""}`} ref={(el) => void (faces.current[k] = el)}>
                {/* eslint-disable-next-line @next/next/no-img-element -- dithered art: must not be resampled */}
                <img className="rolo-art art" data-kind={svcArt(s.kind)} src={`/images/art/svc-${svcArt(s.kind)}.png`} alt="" width={84} height={84} />
                <span className="rolo-text">
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                </span>
              </article>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
