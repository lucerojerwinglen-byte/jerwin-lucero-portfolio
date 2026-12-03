import { CELL, mayonPalette, mayonScene, renderMayon, type Palette, type Scene } from "./mayon";

/** About 12 frames a second: enough for drifting clouds, light on the CPU and battery. */
export const SKY_FRAME_MS = 80;

/** Anything with the two canvas calls the painter needs: a page canvas or an OffscreenCanvas. */
export type SkyContext = {
  createImageData(w: number, h: number): ImageData;
  putImageData(img: ImageData, x: number, y: number): void;
};

export type SkyTimers = {
  now(): number;
  set(fn: () => void, ms: number): unknown;
  clear(handle: unknown): void;
};

const realTimers: SkyTimers = {
  now: () => performance.now(),
  set: (fn, ms) => setTimeout(fn, ms),
  clear: (h) => clearTimeout(h as ReturnType<typeof setTimeout>),
};

/**
 * Draws Mayon (mayon.ts) into a 2D context on a timer. Knows nothing about the page, so it runs
 * the same in a Worker (MayonSky's normal path) or on the main thread (older browsers). `resize`
 * takes the scene size in canvas pixels (one per CELL CSS px).
 */
export function createSkyPainter(ctx: SkyContext, timers: SkyTimers = realTimers) {
  let scene: Scene = mayonScene(1, 1);
  let img = ctx.createImageData(1, 1);
  let palette: Palette = mayonPalette(false);
  let handle: unknown = null;
  let animating = false;
  const t0 = timers.now();

  const paint = () => {
    renderMayon(img.data, scene, palette, animating ? (timers.now() - t0) / 1000 : 0);
    ctx.putImageData(img, 0, 0);
  };
  const stop = () => {
    if (handle !== null) timers.clear(handle);
    handle = null;
  };
  const loop = () => {
    paint();
    handle = timers.set(loop, SKY_FRAME_MS);
  };

  return {
    resize(w: number, h: number) {
      scene = mayonScene(w, h);
      img = ctx.createImageData(w, h);
      paint();
    },
    setNight(night: boolean) {
      palette = mayonPalette(night);
      paint();
    },
    /** true: animate. false: hold one still frame and keep no timer running. */
    setMotion(on: boolean) {
      stop();
      animating = on;
      paint();
      if (on) handle = timers.set(loop, SKY_FRAME_MS);
    },
    dispose: stop,
  };
}

/** Canvas size, in canvas pixels, for a viewport in CSS px. */
export const skySize = (cssW: number, cssH: number) => [Math.ceil(cssW / CELL), Math.ceil(cssH / CELL)] as const;
