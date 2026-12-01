"use client";

import { useEffect } from "react";

/** Five spokes fanning down and out from the cursor, like a click in a comic panel. */
const ANGLES = [135, 180, 225, 270, 315];

/**
 * A small burst of ticks wherever a mouse is clicked. Mouse only: on a touch screen
 * the finger covers it, and it would fire on every scroll tap. CSS removes it under
 * `prefers-reduced-motion`; the nodes still get cleaned up either way.
 */
export function ClickBurst() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      const burst = document.createElement("div");
      burst.className = "click-burst";
      burst.style.left = `${e.clientX}px`;
      burst.style.top = `${e.clientY}px`;
      for (const a of ANGLES) {
        const tick = document.createElement("span");
        // The spans point down by default, so subtract 90deg to read as compass angles.
        tick.style.setProperty("--a", `${a - 90}deg`);
        burst.append(tick);
      }
      document.body.append(burst);
      setTimeout(() => burst.remove(), 500);
    };
    window.addEventListener("pointerdown", onDown);
    return () => window.removeEventListener("pointerdown", onDown);
  }, []);

  return null;
}
