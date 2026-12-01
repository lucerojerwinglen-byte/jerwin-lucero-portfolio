"use client";

import { createContext, useContext, useEffect, useRef } from "react";
import { PRESETS, Spring, fanBase, hoverPose, kickAfterLanding, type Pose, type Preset } from "@/lib/shell/deal";
import { reducedMotion } from "@/lib/shell/dither";

/*
 * Dealt icons (round 2, ADR 0012), rebuilt from jedtan.dev's Experience list at Jerwin's request.
 * One row of a <DealList> is open at a time: the one under the pointer, else the one crossing 70%
 * of the screen height as you scroll (on phones: the one you tap). Opening a row deals its logos
 * out of its date ([data-deal-origin]) into a fanned hand; pointing at a card lifts it and shows
 * its name. The maths is src/lib/shell/deal.ts; this file only drives the DOM.
 */

const reduced = () => reducedMotion() || document.documentElement.dataset.motion === "reduce";

type Prop = "x" | "y" | "r" | "s" | "o";
const PROPS: Prop[] = ["x", "y", "r", "s", "o"];

interface Tile extends Record<Prop, Spring> {
  el: HTMLElement;
  base: Pose;
  live: boolean;
  dealt: boolean;
  landed: boolean;
  job: number;
  dirty: boolean;
}
interface Row {
  el: HTMLElement;
  tiles: Tile[];
}

class DealEngine {
  rows: Row[] = [];
  private open = { i: -1, tiles: [] as Tile[], hov: -1 };
  private queue: { at: number; fn: () => void; tile: Tile; job: number }[] = [];
  private raf = 0;
  private last = 0;
  private scrollRaf = 0;
  private switchTimer = 0;
  private pointerRow = -2;
  mouse = false;

  constructor(private list: HTMLElement) {}

  private get narrow() {
    return this.list.classList.contains("narrow");
  }

  add(el: HTMLElement) {
    const tiles = [...el.querySelectorAll<HTMLElement>(":scope > .deal-hand > .deal-tile")].map(
      (t): Tile => ({
        el: t,
        x: new Spring(0),
        y: new Spring(0),
        r: new Spring(0),
        s: new Spring(1),
        o: new Spring(0),
        base: { x: 0, y: 0, r: 0 },
        live: false,
        dealt: false,
        landed: false,
        job: 0,
        dirty: false,
      }),
    );
    this.rows.push({ el, tiles });
    this.rows.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  }

  remove(el: HTMLElement) {
    this.rows = this.rows.filter((r) => r.el !== el);
  }

  rowOf(target: EventTarget | null) {
    const el = (target as Element | null)?.closest?.("[data-deal-row]");
    return this.rows.findIndex((r) => r.el === el);
  }

  tileOf(target: EventTarget | null): Tile | undefined {
    const el = (target as Element | null)?.closest?.(".deal-tile");
    return el ? this.open.tiles.find((t) => t.el === el) : undefined;
  }

  /* ---- the frame loop ---- */

  private kick() {
    if (!this.raf) {
      this.last = performance.now();
      this.raf = requestAnimationFrame(this.frame);
    }
  }

  private after(ms: number, fn: () => void, tile: Tile) {
    this.queue.push({ at: performance.now() + ms, fn, tile, job: tile.job });
    this.kick();
  }

  private frame = (now: number) => {
    this.raf = 0;
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    for (let i = this.queue.length - 1; i >= 0; i--) {
      const q = this.queue[i];
      if (q.job !== q.tile.job) this.queue.splice(i, 1);
      else if (now >= q.at) {
        this.queue.splice(i, 1);
        q.fn();
      }
    }
    let busy = this.queue.length > 0;
    const steps = Math.max(1, Math.ceil(dt * 240));
    for (const row of this.rows)
      for (const t of row.tiles) {
        let moved = false;
        for (const p of PROPS) {
          const s = t[p];
          if (s.idle) {
            s.x = s.t;
            s.v = 0;
          } else {
            moved = true;
            for (let k = 0; k < steps; k++) s.step(dt / steps);
          }
        }
        if (moved || t.dirty) {
          t.el.style.transform = `translate3d(${t.x.x}px, ${t.y.x}px, 0) rotate(${t.r.x}deg) scale(${t.s.x})`;
          t.el.style.opacity = String(Math.max(0, Math.min(1, t.o.x)));
          t.dirty = false;
        }
        busy ||= moved;
      }
    if (busy) this.kick();
  };

  private go(s: Spring, to: number, preset: Preset) {
    if (reduced()) s.set(to);
    else s.to(to, preset);
  }

  /* ---- layout ---- */

  private layout(i: number) {
    const row = this.rows[i];
    const box = row.el.getBoundingClientRect();
    const o = row.el.querySelector("[data-deal-origin]")?.getBoundingClientRect();
    const origin = o
      ? { x: o.left - box.left, y: o.top - box.top, w: o.width, h: o.height }
      : { x: box.width - 40, y: 16, w: 40, h: 24 };
    const size = this.narrow ? 40 : 42;
    let cx: number, cy: number;
    if (!this.narrow) {
      cx = box.width - 124;
      cy = 46 + size / 2;
    } else {
      cx = box.width / 2;
      cy = box.height - parseFloat(getComputedStyle(row.el).paddingBottom) + 14 + size / 2;
    }
    return {
      size,
      base: fanBase(row.tiles.length, cx, cy, size),
      origin: { x: origin.x + origin.w / 2 - size / 2, y: origin.y + origin.h / 2 - size / 2 },
      grow: size + 28,
    };
  }

  private setLive(t: Tile, on: boolean) {
    t.live = on;
    t.el.classList.toggle("live", on);
    if (!on) t.el.classList.remove("hv");
  }

  private deal(t: Tile, z: number, base: Pose, origin: { x: number; y: number }, delay: number) {
    t.job++;
    t.base = base;
    t.dealt = t.landed = false;
    this.setLive(t, false);
    t.el.style.zIndex = String(z);
    t.x.set(origin.x);
    t.y.set(origin.y);
    t.o.set(0);
    t.s.set(0.55);
    t.r.set(base.r - 24);
    t.dirty = true;
    this.after(
      delay,
      () => {
        t.dealt = true;
        t.o.to(1, PRESETS.fade);
        if (reduced()) {
          t.x.set(t.base.x);
          t.y.set(t.base.y);
          t.r.set(t.base.r);
          t.s.set(1);
          return;
        }
        // Lobbed up and over, then dropped into place with a bounce.
        t.x.to(t.base.x, PRESETS.lob);
        t.y.to(t.base.y - 34, PRESETS.lob);
        t.r.to(t.base.r - 10, PRESETS.lob);
        t.s.to(1.06, PRESETS.lob);
        this.after(
          150,
          () => {
            this.go(t.y, t.base.y, PRESETS.bouncy);
            this.go(t.r, t.base.r, PRESETS.bouncy);
            this.go(t.s, 1, PRESETS.snappy);
          },
          t,
        );
      },
      t,
    );
    this.after(
      delay + (reduced() ? 0 : 330),
      () => {
        t.landed = true;
        this.setLive(t, true);
        if (!reduced()) this.knock(z);
      },
      t,
    );
  }

  /** The cards already down jostle when the next one lands. */
  private knock(landed: number) {
    this.open.tiles.forEach((t, n) => {
      if (n < landed && t.landed) {
        const k = kickAfterLanding(landed, n);
        t.x.v += k.x;
        t.r.v += k.r;
        t.y.v += k.y;
      }
    });
  }

  private openRow(i: number, delay: number) {
    const l = this.layout(i);
    this.list.style.setProperty("--size", `${l.size}px`);
    this.rows[i].el.style.setProperty("--grow", `${l.grow}px`);
    this.open = { i, tiles: this.rows[i].tiles, hov: -1 };
    this.open.tiles.forEach((t, n) => this.deal(t, n, l.base[n], l.origin, delay + n * 90));
  }

  private discard(tiles: Tile[]) {
    tiles.forEach((t, n) => {
      t.job++;
      this.setLive(t, false);
      t.dealt = false;
      this.after(
        reduced() ? 0 : n * 15,
        () => {
          t.o.to(0, PRESETS.fade);
          if (!reduced()) t.y.to(t.y.t + 6, PRESETS.gentle);
        },
        t,
      );
    });
  }

  private pose(preset: Preset = PRESETS.snappy) {
    const bases = this.open.tiles.map((t) => t.base);
    this.open.tiles.forEach((t, n) => {
      if (!t.dealt) return;
      const p = hoverPose(bases, n, this.open.hov);
      this.go(t.x, p.x, preset);
      this.go(t.y, p.y, preset);
      this.go(t.r, p.r, preset);
      this.go(t.s, p.s, preset);
      t.el.style.zIndex = String(n === this.open.hov ? 10 : n);
    });
    this.kick();
  }

  hover(n: number) {
    if (this.open.hov === n) return;
    this.open.hov = n;
    this.open.tiles.forEach((t, k) => t.el.classList.toggle("hv", k === n && t.live));
    this.pose();
  }

  toggleHover(t: Tile) {
    const n = this.open.tiles.indexOf(t);
    this.hover(this.open.hov === n ? -1 : n);
  }

  get current() {
    return this.open.i;
  }

  /** Make row `i` (-1: none) the open one. */
  show(i: number) {
    if (i === this.open.i) return;
    const had = this.open.i >= 0 && this.open.tiles.length > 0;
    const has = i >= 0 && this.rows[i].tiles.length > 0;
    this.rows.forEach((r, n) => r.el.classList.toggle("open", n === i && has));
    let delay = 0;
    if (had) {
      this.discard(this.open.tiles);
      delay = 120;
    }
    if (has) this.openRow(i, delay);
    else this.open = { i, tiles: [], hov: -1 };
  }

  /** Re-fan the open row after its size changed. */
  relayout() {
    if (this.open.i < 0 || !this.open.tiles.length) return;
    const l = this.layout(this.open.i);
    this.list.style.setProperty("--size", `${l.size}px`);
    this.rows[this.open.i].el.style.setProperty("--grow", `${l.grow}px`);
    this.open.tiles.forEach((t, n) => (t.base = l.base[n]));
    this.pose(PRESETS.gentle);
  }

  /** The row crossing 70% of the screen height, as the reference picks it while you scroll. */
  private byScroll() {
    const line = innerHeight * 0.7;
    for (let n = 0; n < this.rows.length; n++) {
      const b = this.rows[n].el.getBoundingClientRect();
      if (b.top <= line && line < b.bottom) return this.rows[n].tiles.length ? n : this.open.i;
    }
    return -1;
  }

  onScroll = () => {
    if (this.scrollRaf) return;
    this.scrollRaf = requestAnimationFrame(() => {
      this.scrollRaf = 0;
      if (this.mouse && this.pointerRow >= 0) return;
      const i = this.byScroll();
      if (i !== this.open.i) {
        this.hover(-1);
        this.show(i);
      }
    });
  };

  /** The pointer moved onto row `i` (-1: left the list). */
  pointAt(i: number) {
    if (i === this.pointerRow) return;
    clearTimeout(this.switchTimer);
    this.pointerRow = i;
    if (i < 0) i = this.byScroll();
    if (i === this.open.i) return;
    if (i < 0 || this.rows[i].tiles.length || this.open.i < 0) this.show(i);
    else this.switchTimer = window.setTimeout(() => this.show(i), 180);
  }

  /** Unmount. The markers are cleared too, or a remount (React's dev double-mount) would find
   *  a "frame already scheduled" that never runs, and ignore every scroll from then on. */
  stop() {
    cancelAnimationFrame(this.raf);
    cancelAnimationFrame(this.scrollRaf);
    clearTimeout(this.switchTimer);
    this.raf = this.scrollRaf = 0;
  }
}

const Ctx = createContext<React.RefObject<DealEngine | null> | null>(null);

/** A list whose rows deal their logos (see the comment at the top). */
export function DealList({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const engine = useRef<DealEngine | null>(null);

  useEffect(() => {
    const list = ref.current!;
    const e = (engine.current ??= new DealEngine(list));

    const over = (ev: PointerEvent) => {
      e.mouse = ev.pointerType === "mouse";
      const tile = e.tileOf(ev.target);
      if (tile) {
        if (e.mouse && tile.live) e.hover(e.rows[e.current]?.tiles.indexOf(tile) ?? -1);
        return;
      }
      const i = e.rowOf(ev.target);
      if (i >= 0) {
        e.hover(-1);
        if (e.mouse) e.pointAt(i);
      }
    };
    const leave = () => {
      if (!e.mouse) return;
      e.hover(-1);
      e.pointAt(-1);
    };
    const click = (ev: MouseEvent) => {
      if (e.mouse) return;
      const tile = e.tileOf(ev.target);
      if (tile) {
        if (tile.live) e.toggleHover(tile);
        return;
      }
      const i = e.rowOf(ev.target);
      if (i < 0) return;
      e.hover(-1);
      e.show(e.current === i ? -1 : i);
    };
    const downOutside = (ev: PointerEvent) => {
      if (!e.mouse && !list.contains(ev.target as Node)) {
        e.hover(-1);
        e.show(-1);
      }
    };
    const focus = (ev: FocusEvent) => {
      if ((ev.target as Element).matches(":focus-visible")) e.show(e.rowOf(ev.target));
    };
    const key = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") {
        e.hover(-1);
        e.show(-1);
      }
    };
    const padded = (ev: TransitionEvent) => {
      if (ev.propertyName === "padding-bottom") e.relayout();
    };
    const resize = new ResizeObserver(() => {
      const narrow = list.clientWidth < 600;
      if (narrow !== list.classList.contains("narrow")) list.classList.toggle("narrow", narrow);
      e.relayout();
    });

    list.classList.toggle("narrow", list.clientWidth < 600);
    list.addEventListener("pointerover", over);
    list.addEventListener("pointerleave", leave);
    list.addEventListener("click", click);
    list.addEventListener("focusin", focus);
    list.addEventListener("transitionend", padded);
    document.addEventListener("pointerdown", downOutside);
    document.addEventListener("keydown", key);
    addEventListener("scroll", e.onScroll, { passive: true });
    addEventListener("resize", e.onScroll);
    resize.observe(list);
    document.fonts?.ready.then(() => e.relayout());
    e.onScroll();
    return () => {
      list.removeEventListener("pointerover", over);
      list.removeEventListener("pointerleave", leave);
      list.removeEventListener("click", click);
      list.removeEventListener("focusin", focus);
      list.removeEventListener("transitionend", padded);
      document.removeEventListener("pointerdown", downOutside);
      document.removeEventListener("keydown", key);
      removeEventListener("scroll", e.onScroll);
      removeEventListener("resize", e.onScroll);
      resize.disconnect();
      e.stop();
    };
  }, []);

  return (
    <Ctx.Provider value={engine}>
      <div ref={ref} className={`deal ${className}`}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export interface DealTile {
  label: string;
  /** The logo, rendered on the server (src/components/home/Logo.tsx). */
  mark: React.ReactNode;
}

/**
 * One row of a <DealList>. Mark the element the cards come out of with `data-deal-origin`
 * (the row's date). The names are also written out for screen readers, as the cards are decoration.
 */
export function DealRow({
  tiles,
  className = "",
  children,
}: {
  tiles: DealTile[];
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const engine = useContext(Ctx);

  useEffect(() => {
    const el = ref.current!;
    let joined: DealEngine | null = null;
    // The list's effect runs after its rows' (children first), so wait a frame for the engine.
    const id = requestAnimationFrame(() => {
      joined = engine?.current ?? null;
      joined?.add(el);
      joined?.onScroll();
    });
    return () => {
      cancelAnimationFrame(id);
      joined?.remove(el);
    };
  }, [engine]);

  return (
    <div ref={ref} className={`deal-row ${className}`} data-deal-row="">
      {children}
      {tiles.length > 0 && (
        <>
          <p className="sr-only">Stack: {tiles.map((t) => t.label).join(", ")}.</p>
          <div className="deal-hand" aria-hidden="true">
            {tiles.map((t) => (
              <span className="deal-tile" key={t.label}>
                <span className="deal-face">{t.mark}</span>
                <span className="deal-label">{t.label}</span>
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
