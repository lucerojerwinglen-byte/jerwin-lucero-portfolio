"use client";

import { useEffect, useRef } from "react";
import { bayerAt } from "@/lib/shell/dither";

/** Photo-fine: one dither dot per CSS pixel, like the reference portrait (the page art uses 3px). */
const DOT = 1;

/**
 * Four tones, dark to light. Every tone is painted, the lightest included: only pixels that
 * are transparent in the source stay clear. (Leaving the lightest tone clear made highlights
 * show the circle behind them, which in dark mode read as dark holes in the face.)
 */
const LEVELS = [17, 90, 170, 240];

/** Rec. 709 luminance, which keeps a drawing's reds from going muddy. */
const luma = (r: number, g: number, b: number) => (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/**
 * Redraw `img` into `canvas` as ordered-dithered greys, `dot` CSS pixels per dot,
 * fitted inside the canvas's parent box (like object-fit: contain). Transparent source
 * pixels stay transparent, so a cut-out keeps its edge. Shared by the portrait and gear.
 */
export function ditherImage(img: HTMLImageElement, canvas: HTMLCanvasElement, dot = DOT) {
  const box = canvas.parentElement?.getBoundingClientRect();
  const w = Math.round((box?.width ?? 280) / dot);
  const h = Math.round((box?.height ?? 280) / dot);
  if (!w || !h || !img.naturalWidth) return;
  canvas.width = w;
  canvas.height = h;
  canvas.style.width = `${w * dot}px`;
  canvas.style.height = `${h * dot}px`;

  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return;
  const scale = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);

  const data = ctx.getImageData(0, 0, w, h);
  const px = data.data;
  for (let i = 0; i < w * h; i++) {
    if (px[4 * i + 3] < 128) {
      px[4 * i + 3] = 0;
      continue;
    }
    const x = i % w;
    const y = Math.floor(i / w);
    const level = Math.min(3, Math.floor(luma(px[4 * i], px[4 * i + 1], px[4 * i + 2]) * 3 + bayerAt(x, y)));
    px[4 * i] = px[4 * i + 1] = px[4 * i + 2] = LEVELS[level];
    px[4 * i + 3] = 255;
  }
  ctx.putImageData(data, 0, 0);
}

/** Load `src`, then dither it into the canvas. Returns a cancel function. */
export function ditherFrom(src: string, canvas: HTMLCanvasElement, dot = DOT): () => void {
  const img = new Image();
  img.decoding = "async";
  img.src = src;
  let done = false;
  const run = () => !done && ditherImage(img, canvas, dot);
  img.decode().then(run, () => img.addEventListener("load", run, { once: true }));
  return () => {
    done = true;
  };
}

/**
 * The portrait, as pixel art. It shows in colour for three seconds, dissolves into
 * the dither, and comes back to colour on hover (CSS owns both crossfades). The
 * dithered copy is generated in the browser from the same file, so there is no
 * second asset to keep in sync.
 *
 * `develop` (homepage hero, round 3, ADR 0015) runs it the other way, once: the pixels develop
 * into the photo behind a scan line, and pointing at it flips it back to pixels.
 */
export function DitherPortrait({ src, alt, develop = false }: { src: string; alt: string; develop?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    if (!target) return;
    return ditherFrom(src, target);
  }, [src]);

  return (
    <span className={`avatar${develop ? " develop" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- paired with a canvas that must match it pixel for pixel */}
      <img className="avatar-color" src={src} alt={alt} />
      <canvas ref={canvas} aria-hidden="true" />
      {develop && <span className="avatar-scan" aria-hidden="true" />}
    </span>
  );
}
