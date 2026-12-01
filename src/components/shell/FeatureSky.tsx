"use client";

import { useEffect, useRef } from "react";
import { cloudField, paintField, TILE } from "@/lib/shell/clouds";
import { reducedMotion } from "@/lib/shell/dither";

/** Blocks are chunkier inside a card than on the page, so the art reads at this size. */
const PX = 4;
/** How far the cloud bank sits below the card's bottom edge. */
const SINK = 26;

/**
 * The weather inside the feature banner: the same dithered cloud bank as the page
 * foot, generated at card scale and drifting slowly behind the text.
 *
 * The card pins itself to light colours, so this canvas is never inverted.
 */
export function FeatureSky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const card = canvas?.parentElement;
    if (!canvas || !card) return;

    const draw = () => {
      // Only the lower half of the card is sky, so the title never sits inside a cloud.
      const height = Math.max(10, Math.round((card.clientHeight * 0.55 + SINK) / PX));
      const img = paintField(cloudField(height, { base: 1, r: [0.16, 0.34], pile: 0.5, gap: 0.5, speed: 6 }), height, false);
      canvas.width = TILE + Math.ceil(card.clientWidth / PX);
      canvas.height = height;
      canvas.style.width = `${canvas.width * PX}px`;
      canvas.style.height = `${height * PX}px`;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      for (let x = 0; x < canvas.width; x += TILE) ctx.putImageData(img, x, 0);
    };

    draw();
    if (reducedMotion()) return;
    const travel = TILE * PX;
    const anim = canvas.animate(
      { transform: ["translateX(0)", `translateX(-${travel}px)`] },
      { duration: (travel / 14) * 1000, iterations: Infinity },
    );
    return () => anim.cancel();
  }, []);

  return <canvas ref={ref} className="feature-sky" aria-hidden="true" />;
}
