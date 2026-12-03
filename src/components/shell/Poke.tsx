"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { safeLocalStorage } from "@/lib/home/storage";
import { reducedMotion } from "@/lib/shell/dither";
import { MAX_BATCH, shownAfterBatch, type BatchResult } from "@/lib/shell/poke";
import { play } from "@/lib/shell/sound";
import { createWebFx, SHOT, type WebFx } from "@/lib/shell/web-fx";
import { TINGLE, tingleD } from "@/lib/shell/web-shape";

const KEY = "pokes";
const WEB_ICON = (
  <svg className="poke-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M12 6.5l4.8 2.7v5.6L12 17.5l-4.8-2.7V9.2z" />
  </svg>
);
const still = () => reducedMotion() || document.documentElement.getAttribute("data-motion") === "reduce";

/**
 * The number, as an odometer: on a single +1 the old digits roll up and out while the new ones
 * roll in, in the web red, then settle to ink. Anything else (the first value, a server total,
 * reduced motion) just sets the text.
 */
function Odometer({ value }: { value: number | null }) {
  const box = useRef<HTMLSpanElement>(null);
  const shown = useRef<number | null>(null);
  useEffect(() => {
    const el = box.current;
    const cur = el?.firstElementChild as HTMLElement | null;
    if (!el || !cur) return;
    const text = value === null ? "–" : value.toLocaleString();
    const rolls = shown.current !== null && value === shown.current + 1 && !still() && el.childElementCount === 1;
    shown.current = value;
    if (!rolls) {
      cur.textContent = text;
      return;
    }
    const next = document.createElement("span");
    next.textContent = text;
    next.className = "odo-next";
    el.append(next);
    const ease = "cubic-bezier(.3,.9,.3,1)";
    const red = getComputedStyle(document.documentElement).getPropertyValue("--web").trim();
    const ink = getComputedStyle(el).color;
    cur.animate([{ transform: "none" }, { transform: "translateY(-100%)" }], { duration: 300, delay: SHOT, easing: ease, fill: "both" });
    next
      .animate(
        [
          { transform: "translateY(100%)", color: red },
          { transform: "none", color: red, offset: 0.55 },
          { transform: "none", color: ink },
        ],
        { duration: 520, delay: SHOT, easing: ease, fill: "both" },
      )
      .finished.then(() => {
        cur.getAnimations().forEach((a) => a.cancel());
        cur.textContent = shown.current === null ? "–" : shown.current.toLocaleString(); // the latest, if clicks piled up
        next.remove();
      })
      .catch(() => undefined); // cancelled by a newer value: that one sets the text
  }, [value]);
  return (
    <span className="odo" ref={box} aria-live="polite">
      <span>–</span>
    </span>
  );
}

type Mode = "global" | "local";

/**
 * A pointless button, on purpose, in Spider-Man's clothes (ADR 0027, redesigned by ADR 0040):
 * a clean pill that turns into the web shooter on hover, with five squiggles tingling above it.
 * "Thwip!" shoots a braided web from the button to a spot on the page, where it lands, flares into a
 * narrow fan, hangs, and retracts. Drawn by `web-fx.ts`; the sounds are the arcade pack.
 *
 * Global mode: the site-wide total for this month, from /api/poke. Clicks count instantly
 * on screen and are sent in batches — after a 1s pause, at 50, or when the tab is hidden
 * (with `keepalive`, so leaving the page doesn't lose them).
 *
 * Local mode, when the counter isn't set up or can't be reached: the visitor's own count,
 * kept in this browser, and labelled as theirs. A total is only ever called "this month"
 * when it came from the server.
 */
export function Poke() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [count, setCount] = useState<number | null>(null);
  const pending = useRef(0);
  const timer = useRef<number | undefined>(undefined);
  const modeRef = useRef<Mode | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLSpanElement>(null);
  const layer = useRef<HTMLCanvasElement>(null);
  const fx = useRef<WebFx | null>(null);
  const [mounted, setMounted] = useState(false);
  const lastSense = useRef(-Infinity);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  // The web's canvas is a full-page layer in <body> (a fixed layer inside the sidebar could be clipped).
  useEffect(() => {
    if (!mounted || !layer.current) return;
    const f = createWebFx(layer.current, () => btn.current?.querySelector<HTMLElement>(".poke-dot") ?? btn.current, () => play("poke", "drop", 0.3));
    fx.current = f;
    const onResize = () => f.resize();
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      f.destroy();
      fx.current = null;
    };
  }, [mounted]);

  function flush() {
    clearTimeout(timer.current);
    const n = pending.current;
    if (!n || modeRef.current !== "global") return;
    pending.current = 0;
    fetch("/api/poke", { method: "POST", body: String(n), keepalive: true })
      .then(async (r): Promise<BatchResult> => {
        if (r.ok) return { kind: "ok", count: (await r.json()).count };
        if (r.status === 429) return { kind: "limited", count: (await r.json()).count };
        // 503: the counter can't take writes (ADR 0013), so fall back to counting in this browser.
        if (r.status === 503) return { kind: "unavailable", local: Number(safeLocalStorage()?.getItem(KEY)) || 0 };
        throw new Error(`HTTP ${r.status}`);
      })
      .catch((e): BatchResult => {
        console.warn(`[poke] ${n} pokes were not saved:`, e instanceof Error ? e.message : e);
        return { kind: "failed" };
      })
      // The server's total (or our count minus the lost batch), plus anything clicked meanwhile.
      .then((result) => {
        const next = shownAfterBatch({ shown: 0, sent: n, pending: pending.current, result }); // shown only matters for "failed"
        if (result.kind === "unavailable") {
          console.warn("[poke] the counter can't save right now; counting this browser's pokes instead");
          modeRef.current = "local";
          setMode("local");
          pending.current = 0;
          try {
            safeLocalStorage()?.setItem(KEY, String(next));
          } catch {
            /* storage full or blocked: the count just doesn't persist */
          }
          setCount(next);
        } else {
          setCount((shown) => shownAfterBatch({ shown: shown ?? 0, sent: n, pending: pending.current, result }));
        }
      });
  }

  useEffect(() => {
    const goLocal = () => {
      modeRef.current = "local";
      setMode("local");
      setCount(Number(safeLocalStorage()?.getItem(KEY)) || 0);
    };
    fetch("/api/poke")
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((d: { count: number | null }) => {
        if (d.count === null) return goLocal(); // the counter isn't set up yet
        modeRef.current = "global";
        setMode("global");
        setCount(d.count + pending.current);
      })
      .catch(goLocal);

    const onHide = () => document.visibilityState === "hidden" && flush();
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  const poke = () => {
    setCount((c) => (c ?? 0) + 1);
    if (modeRef.current === "local") {
      const s = safeLocalStorage();
      try {
        s?.setItem(KEY, String((Number(s.getItem(KEY)) || 0) + 1));
      } catch {
        /* storage full or blocked mid-visit: the count just doesn't persist */
      }
    } else {
      pending.current += 1;
      clearTimeout(timer.current);
      if (pending.current >= MAX_BATCH) flush();
      else timer.current = window.setTimeout(flush, 1000);
    }

    if (still()) return; // reduced motion: the number changes, nothing flies
    const el = btn.current;
    el?.animate(
      [
        { transform: "scale(1)" },
        { transform: "scale(.92,.86) translateY(2px)", offset: 0.22 },
        { transform: "scale(1.05,1.08) translateY(-1px)", offset: 0.55 },
        { transform: "scale(.99)", offset: 0.8 },
        { transform: "scale(1)" },
      ],
      { duration: 380, easing: "cubic-bezier(.2,.8,.2,1)" },
    );
    play("poke", "thwip", 0.6);
    fx.current?.shoot();
  };

  // Spider-sense: five squiggles over the button when the pointer arrives. Not on touch, not more than once in 2 s.
  const sense = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || still()) return;
    const now = performance.now();
    if (now - lastSense.current < 2000) return;
    lastSense.current = now;
    const el = box.current;
    if (el) {
      el.classList.remove("is-tingling");
      void el.offsetWidth; // restart the animation
      el.classList.add("is-tingling");
    }
    play("poke", "hover", 0.2);
  };

  return (
    <div className="poke">
      <div className="sidebar-foot-text">
        <span>{mode === "local" ? "Your webs" : "Webs this month"}</span>
        <span className="sidebar-foot-place">
          <Odometer value={count} />
        </span>
      </div>
      <span className="poke-push" ref={box}>
        <button ref={btn} type="button" className="sidebar-cta poke-btn" onClick={poke} onPointerEnter={sense}>
          <span className="poke-dot">{WEB_ICON}</span>
          Thwip!
        </button>
        <span className="poke-tingle" aria-hidden="true">
          {[0, 1].map((round) => (
            <svg key={round} className={round ? "poke-sq poke-sq2" : "poke-sq"} width="1" height="1">
              {TINGLE.map((deg) => (
                <path key={deg} pathLength="1" d={tingleD(deg)} />
              ))}
            </svg>
          ))}
        </span>
      </span>
      {mounted && createPortal(<canvas ref={layer} className="poke-fx" aria-hidden="true" />, document.body)}
    </div>
  );
}
