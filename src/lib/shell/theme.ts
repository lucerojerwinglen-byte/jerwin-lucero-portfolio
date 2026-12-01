import { DITHER_MS, DITHER_PX, ditherThresholds, ease } from "./dither";

type Transition = { ready: Promise<void> };
type DocWithVT = Document & { startViewTransition?: (cb: () => void) => Transition };

/**
 * Animate the incoming theme in as a pixel dissolve, by stepping a generated mask
 * over `::view-transition-new(root)`.
 *
 * The mask is a stack of 31 pre-rendered PNGs rather than a live canvas: a view
 * transition's pseudo-elements can't be painted into, but they can be masked, and
 * 31 steps at 1000ms is well under one frame apart visually.
 */
function animateDither() {
  const w = Math.ceil(innerWidth / DITHER_PX);
  const h = Math.ceil(innerHeight / DITHER_PX);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const img = ctx.createImageData(w, h);
  const px = img.data;
  const thresholds = ditherThresholds(w, h);

  const frames = Array.from({ length: 31 }, (_, i) => {
    const cut = 1.02 * ease(i / 30);
    for (let k = 0; k < thresholds.length; k++) px[4 * k + 3] = thresholds[k] < cut ? 255 : 0;
    ctx.putImageData(img, 0, 0);
    return {
      maskImage: `url(${canvas.toDataURL()})`,
      maskSize: `${w * DITHER_PX}px ${h * DITHER_PX}px`,
      maskRepeat: "no-repeat",
      imageRendering: "pixelated",
    };
  });

  document.documentElement.animate(frames, {
    duration: DITHER_MS,
    pseudoElement: "::view-transition-new(root)",
  });
}

/**
 * Switch the theme. Where the browser supports view transitions and motion is
 * allowed, the new theme dissolves in pixel by pixel; otherwise it just switches.
 *
 * `apply` must change the theme synchronously — pass a `flushSync` wrapper around
 * `setTheme`, or the transition captures the old state twice and nothing animates.
 */
export function switchTheme(apply: () => void) {
  const doc = document as DocWithVT;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!doc.startViewTransition || reduced) {
    apply();
    return;
  }
  doc.startViewTransition(apply).ready.then(animateDither, () => {});
}
