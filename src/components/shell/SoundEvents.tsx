"use client";

import { useEffect } from "react";
import { play, pressCue } from "@/lib/shell/sound";

/**
 * What speaks: every link, button and summary on the page, so a new part is never silent. Parts that
 * are not buttons (cards, plates) opt in to a hover tick with `data-hover-sound`.
 * `data-sound="own"` on an element means its component plays its own cue on click (a roll, a swipe),
 * so this listener stays quiet for the press; `data-sound="none"` silences hover and press.
 */
const TARGET = "a[href], button:not(:disabled), summary, [role='button'], [data-hover-sound]";
const OFF = ".poke-btn, [data-sound='none']";
const OWN = "[data-sound]"; // bare or "own"

/**
 * Hover and click sounds for the whole shell, from a few listeners on the document (ADR 0028,
 * widened by ADR 0033), so pages need no sound code of their own. Hover is mouse only: a finger has none.
 */
export function SoundEvents() {
  useEffect(() => {
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !(e.target instanceof Element)) return;
      if (e.target.matches(TARGET) && !e.target.closest(OFF)) play("ui", "hover", 0.12);
    };
    const onClick = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      const hit = e.target.closest(TARGET);
      if (!hit || hit.closest(OFF) || hit.closest(OWN)) return;
      play(
        "ui",
        pressCue({
          expanded: hit.getAttribute("aria-expanded"),
          pressed: hit.getAttribute("aria-pressed"),
          popover: hit.getAttribute("popovertarget"),
        }),
        0.4,
      );
    };
    // The contact popover and any dialog (the file viewer): a soft "close" when it goes away.
    const onToggle = (e: Event) => {
      if ((e.target as Element).id === "contact" && (e as ToggleEvent).newState === "closed") play("ui", "close", 0.3);
    };
    const onDialogClose = (e: Event) => {
      if (e.target instanceof HTMLDialogElement) play("ui", "close", 0.3);
    };
    document.addEventListener("pointerenter", onEnter, true);
    document.addEventListener("click", onClick);
    document.addEventListener("toggle", onToggle, true);
    document.addEventListener("close", onDialogClose, true);
    return () => {
      document.removeEventListener("pointerenter", onEnter, true);
      document.removeEventListener("click", onClick);
      document.removeEventListener("toggle", onToggle, true);
      document.removeEventListener("close", onDialogClose, true);
    };
  }, []);

  return null;
}
