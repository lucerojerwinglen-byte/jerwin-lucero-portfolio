"use client";

import { useEffect, useRef } from "react";
import { ditherFrom } from "./DitherPortrait";

/** A gear photo: dithered at rest, in colour on hover (CSS crossfades the two). */
export function GearImage({ src, alt }: { src: string; alt: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => (canvas.current ? ditherFrom(src, canvas.current, 2) : undefined), [src]);
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element -- paired with a canvas drawn from the same file */}
      <img className="gear-color" src={src} alt={alt} />
      <canvas ref={canvas} aria-hidden="true" />
    </>
  );
}
