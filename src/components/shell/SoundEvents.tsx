"use client";

import { useEffect } from "react";
import { play } from "@/lib/shell/sound";

/** Where a pointer gets a soft tick. Chosen, not "every link": too much and it becomes noise. */
const HOVER = ".nav-link, .sidebar-cta:not(.poke-btn), .foot-btn, .icon-btn, .row, .work-card, .link-card, .more-btn";
/** Where a click gets a press. The Poke button and the Contact opener make their own sounds. */
const PRESS = `${HOVER}, .chip`;

/**
 * Hover and click sounds for the whole shell, from two listeners on the document (ADR 0028), so
 * pages need no sound code of their own. Mouse hover only: a finger has no hover.
 */
export function SoundEvents() {
  useEffect(() => {
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
      if (e.target.matches(HOVER)) play("ui", "hover", 0.12);
    };
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const hit = e.target.closest(PRESS);
      if (!hit || hit.matches(".poke-btn, [data-sound]")) return;
      play("ui", hit.matches('[popovertarget="contact"]') ? "open" : "press", 0.4);
    };
    // The contact popover: a soft "close" when it goes away.
    const onToggle = (e: Event) => {
      if ((e as ToggleEvent).newState === "closed" && (e.target as Element).id === "contact") play("ui", "close", 0.3);
    };
    document.addEventListener("pointerenter", onEnter, true);
    document.addEventListener("click", onClick);
    document.addEventListener("toggle", onToggle, true);
    return () => {
      document.removeEventListener("pointerenter", onEnter, true);
      document.removeEventListener("click", onClick);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, []);

  return null;
}
