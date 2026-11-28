"use client";

import { useEffect, useRef, useState } from "react";
import { safeLocalStorage } from "@/lib/home/storage";
import { MAX_BATCH, shownAfterBatch, type BatchResult } from "@/lib/shell/poke";

const KEY = "pokes";
/** What floats up out of the button: text, or a picture when it starts with "/". */
const CONFETTI = ["+1", "👋", "👉", "/images/jerwin-nocap.webp"];

type Mode = "global" | "local";

/**
 * A pointless button, on purpose: somewhere on the page that just answers you.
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

  const poke = (e: React.MouseEvent<HTMLButtonElement>) => {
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

    const box = e.currentTarget.getBoundingClientRect();
    const float = document.createElement("span");
    float.className = "poke-float";
    float.style.left = `${box.left + box.width / 2}px`;
    float.style.top = `${box.top}px`;
    float.style.setProperty("--dx", `${60 * Math.random() - 30}px`);
    float.style.setProperty("--r", `${40 * Math.random() - 20}deg`);
    const pick = CONFETTI[Math.floor(Math.random() * CONFETTI.length)];
    if (pick.startsWith("/")) {
      const img = document.createElement("img");
      img.src = pick;
      img.alt = "";
      img.className = "poke-face";
      float.append(img);
    } else float.textContent = pick;
    document.body.append(float);
    setTimeout(() => float.remove(), 900);
  };

  return (
    <div className="poke">
      <div className="sidebar-foot-text">
        <span>{mode === "local" ? "Your pokes" : "Pokes this month"}</span>
        <span className="sidebar-foot-place" aria-live="polite">
          {count === null ? "–" : count.toLocaleString()}
        </span>
      </div>
      <button type="button" className="sidebar-cta poke-btn" onClick={poke}>
        <span aria-hidden="true">👉</span>
        Poke
      </button>
    </div>
  );
}
