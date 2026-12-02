"use client";

import { useEffect, type RefObject } from "react";

/**
 * Closes a small pop-up on Escape (and returns focus to its button) or on a press outside it.
 * Escape is caught first so it closes the pop-up, not the phone menu behind it.
 */
export function useDismiss(open: boolean, close: () => void, wrap: RefObject<HTMLElement | null>, button: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      close();
      button.current?.focus();
    };
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && close();
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open, close, wrap, button]);
}
