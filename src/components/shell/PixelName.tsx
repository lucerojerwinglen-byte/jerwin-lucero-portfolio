"use client";

import { useEffect, useRef, useState } from "react";
import { bayerAt, reducedMotion } from "@/lib/shell/dither";

/** Three ink levels, dark to light, for the dithered glyphs. */
const LEVELS = [17, 90, 170];
/** Pixel sizes to step through: the name resolves from 8px blocks down to real type. */
const STEPS = [8, 6, 4, 3, 2, 1];
/** How long each step holds. */
const STEP_MS = 90;

/**
 * Draw `text` into `canvas` as dithered blocks of `size` CSS px, matching the host
 * element's own font so the pixel version sits exactly where the real text will.
 */
function drawPixels(host: HTMLElement, canvas: HTMLCanvasElement, text: string, size: number) {
  const style = getComputedStyle(host);
  const { width, height } = host.getBoundingClientRect();
  const w = Math.ceil(width / size);
  const h = Math.ceil(height / size);
  if (!w || !h) return;

  canvas.width = w;
  canvas.height = h;
  canvas.style.width = `${w * size}px`;
  canvas.style.height = `${h * size}px`;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  ctx.font = `${style.fontWeight} ${parseFloat(style.fontSize) / size}px ${style.fontFamily}`;
  if (style.letterSpacing !== "normal") ctx.letterSpacing = `${parseFloat(style.letterSpacing) / size}px`;

  const m = ctx.measureText(text);
  const ascent = m.fontBoundingBoxAscent;
  const descent = m.fontBoundingBoxDescent;
  ctx.fillText(text, 0, (height / size - ascent - descent) / 2 + ascent);

  // Quantise coverage into 4 ordered-dither levels; the lightest level is left blank.
  const img = ctx.getImageData(0, 0, w, h);
  const px = img.data;
  for (let i = 0; i < w * h; i++) {
    const x = i % w;
    const level = Math.floor((1 - px[4 * i + 3] / 255) * 3 + bayerAt(x, Math.floor(i / w)));
    if (level < 3) px[4 * i] = px[4 * i + 1] = px[4 * i + 2] = LEVELS[level];
    px[4 * i + 3] = level < 3 ? 255 : 0;
  }
  ctx.putImageData(img, 0, 0);
}

/**
 * The name, resolving out of pixels. It starts as 8px dithered blocks and sharpens
 * in six steps until the real text takes over — a small nod to the dither art the
 * rest of the page is built from.
 */
export function PixelName({ text }: { text: string }) {
  const host = useRef<HTMLSpanElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [resolved, setResolved] = useState(false);

  useEffect(() => {
    if (reducedMotion()) {
      // The motion setting only exists in the browser, so the server always renders the pixel state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setResolved(true);
      return;
    }
    let step = 0;
    let timer = 0;
    let cancelled = false;

    const tick = () => {
      if (cancelled) return;
      if (step === STEPS.length) {
        setResolved(true);
        return;
      }
      if (host.current && canvas.current) drawPixels(host.current, canvas.current, text, STEPS[step]);
      step += 1;
      timer = window.setTimeout(tick, STEP_MS);
    };
    // Wait for the webfont: measuring against a fallback would misplace every block.
    document.fonts.ready.then(tick);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text]);

  return (
    <span ref={host} className={`pixel-name${resolved ? "" : " is-pixel"}`}>
      {text}
      {!resolved && <canvas ref={canvas} width={0} height={0} aria-hidden="true" />}
    </span>
  );
}
