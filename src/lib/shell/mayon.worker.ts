/// <reference lib="webworker" />
// Draws the Mayon sky off the main thread (speed ticket). MayonSky.tsx hands over the canvas once,
// then sends small messages: size, theme, motion on/off.
import { createSkyPainter } from "./sky-painter";

export type SkyMessage =
  | { type: "init"; canvas: OffscreenCanvas; w: number; h: number; night: boolean; animate: boolean }
  | { type: "resize"; w: number; h: number }
  | { type: "night"; night: boolean }
  | { type: "motion"; animate: boolean };

let painter: ReturnType<typeof createSkyPainter> | null = null;
let canvas: OffscreenCanvas | null = null;

self.onmessage = (e: MessageEvent<SkyMessage>) => {
  const m = e.data;
  if (m.type === "init") {
    const ctx = m.canvas.getContext("2d");
    if (!ctx) return;
    canvas = m.canvas;
    canvas.width = m.w;
    canvas.height = m.h;
    painter = createSkyPainter(ctx);
    painter.setNight(m.night);
    painter.resize(m.w, m.h);
    painter.setMotion(m.animate);
    return;
  }
  if (!painter) return;
  if (m.type === "resize") {
    if (canvas) {
      canvas.width = m.w;
      canvas.height = m.h;
    }
    painter.resize(m.w, m.h);
  }
  else if (m.type === "night") painter.setNight(m.night);
  else painter.setMotion(m.animate);
};
