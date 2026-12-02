"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { reducedMotion } from "@/lib/shell/dither";
import { PixelArt, type ArtKind } from "./PixelArt";

/*
 * Services. Round 4 (ADR 0016): the pixel cards in one row, one card tall. Round 5 (ADR 0017,
 * pick C "slow drift"): no arrows. The row drifts slowly by itself in an endless loop and stops
 * while the visitor points at it, touches it, drags it or tabs into it; it is a native
 * sideways scroller, so a swipe, a trackpad or the arrow keys move it too, and a mouse can drag
 * it. Pointing at a card plays its drawing.
 *
 * The loop is the list drawn twice: when the first copy has scrolled fully out, the scroll
 * position jumps back by one copy's width, which looks identical. The second copy is
 * aria-hidden and inert so it is never read or tabbed twice; inert also makes it ignore the
 * pointer, so the card under the pointer is found from the card positions instead of :hover.
 *
 * It never drifts under Reduce motion (the OS's or the site's own switch) or while off screen.
 */

type Item = { kind: ArtKind; title: string; body: string };

/** Pixels per second: about a minute for the whole row of seven to pass. */
const SPEED = 28;
/** After a swipe, a drag or a wheel, wait this long before drifting again. */
const IDLE_MS = 2200;

function Card({ s, hot, copy = false }: { s: Item; hot: boolean; copy?: boolean }) {
  return (
    <article className={`svc-card${hot ? " hot" : ""}`} {...(copy ? { "aria-hidden": true, inert: true } : {})}>
      <span className="svc-cover">
        <PixelArt kind={s.kind} play={hot} />
      </span>
      <span className="svc-text">
        <h3>{s.title}</h3>
        <p>{s.body}</p>
      </span>
    </article>
  );
}

export function ServicesRail({ items }: { items: Item[] }) {
  const rail = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  // Why the drift is paused right now; it moves only when every reason is gone.
  const hold = useRef({ pointer: false, focus: false, busy: false, offscreen: true });
  const idle = useRef(0);
  const drag = useRef<{ x: number; left: number; id: number } | null>(null);

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const cards = el.children as HTMLCollectionOf<HTMLElement>;
    const n = cards.length / 2;

    // One copy's width: where the second copy starts, measured from the first card.
    const loop = () => (cards[n] ? cards[n].offsetLeft - cards[0].offsetLeft : 0);
    const wrap = () => {
      const w = loop();
      if (w <= 0) return;
      if (el.scrollLeft >= w) el.scrollLeft -= w;
      else if (el.scrollLeft <= 0) el.scrollLeft += w;
    };
    el.addEventListener("scroll", wrap, { passive: true });

    // The visitor scrolling (wheel, trackpad, swipe) holds the drift until things go quiet.
    const busy = () => {
      hold.current.busy = true;
      clearTimeout(idle.current);
      idle.current = window.setTimeout(() => (hold.current.busy = false), IDLE_MS);
    };
    el.addEventListener("wheel", busy, { passive: true });
    el.addEventListener("touchstart", busy, { passive: true });
    el.addEventListener("touchmove", busy, { passive: true });

    const io = new IntersectionObserver(([e]) => (hold.current.offscreen = !e.isIntersecting));
    io.observe(el);

    let raf = 0;
    if (!reducedMotion() && document.documentElement.dataset.motion !== "reduce") {
      // scrollLeft is rounded to whole pixels in some browsers, so keep the exact position here.
      let pos = el.scrollLeft;
      let last = performance.now();
      let paused = true;
      const tick = (now: number) => {
        const dt = Math.min(64, now - last);
        last = now;
        const h = hold.current;
        if (h.pointer || h.focus || h.busy || h.offscreen) paused = true;
        else {
          // Pick up from wherever the visitor left it.
          if (paused) pos = el.scrollLeft;
          paused = false;
          pos += (SPEED * dt) / 1000;
          const w = loop();
          if (w > 0 && pos >= w) pos -= w;
          el.scrollLeft = pos;
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(idle.current);
      io.disconnect();
      el.removeEventListener("scroll", wrap);
      el.removeEventListener("wheel", busy);
      el.removeEventListener("touchstart", busy);
      el.removeEventListener("touchmove", busy);
    };
  }, []);

  /** The card under the pointer, by position, in either copy (0..2n-1), or null. */
  const cardAt = (x: number, y: number) => {
    const cards = rail.current?.querySelectorAll<HTMLElement>(".svc-card") ?? [];
    for (let i = 0; i < cards.length; i++) {
      const r = cards[i].getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return i;
    }
    return null;
  };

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
        className={`rail${dragging ? " dragging" : ""}`}
        ref={rail}
        tabIndex={0}
        role="region"
        aria-label="Services, scroll sideways"
        onPointerEnter={() => (hold.current.pointer = true)}
        onPointerLeave={() => {
          hold.current.pointer = false;
          if (!dragging) drag.current = null;
          setHot(null);
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (d) {
            const dx = e.clientX - d.x;
            if (!dragging && Math.abs(dx) > 4) {
              setDragging(true);
              rail.current?.setPointerCapture(d.id);
            }
            if (rail.current) rail.current.scrollLeft = d.left - dx;
          }
          setHot(cardAt(e.clientX, e.clientY));
        }}
        onPointerDown={(e) => {
          // Touch scrolls natively; a mouse drags the row by hand.
          if (e.pointerType !== "mouse" || e.button !== 0 || !rail.current) return;
          drag.current = { x: e.clientX, left: rail.current.scrollLeft, id: e.pointerId };
        }}
        onPointerUp={() => {
          drag.current = null;
          setDragging(false);
        }}
        onPointerCancel={() => {
          drag.current = null;
          setDragging(false);
        }}
        onFocus={() => (hold.current.focus = true)}
        onBlur={() => (hold.current.focus = false)}
      >
        {items.map((s, i) => (
          <Card key={s.title} s={s} hot={hot === i} />
        ))}
        {/* The looping copy: aria-hidden and inert, so it is never read out or tabbed twice. */}
        {items.map((s, i) => (
          <Card key={`copy-${s.title}`} s={s} hot={hot === items.length + i} copy />
        ))}
      </div>
    </div>
  );
}
