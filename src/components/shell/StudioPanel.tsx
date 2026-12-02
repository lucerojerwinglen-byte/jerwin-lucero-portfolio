"use client";

import { useCallback, useRef, useState } from "react";
import { DitherStudio } from "./DitherStudio";
import { useDismiss } from "./useDismiss";

/** A tiny dithered checker, the Studio button's icon. */
function StudioIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <rect x="1" y="1" width="3" height="3" />
      <rect x="7" y="1" width="3" height="3" />
      <rect x="4" y="4" width="3" height="3" />
      <rect x="10" y="4" width="3" height="3" />
      <rect x="1" y="7" width="3" height="3" />
      <rect x="7" y="7" width="3" height="3" />
      <rect x="4" y="10" width="3" height="3" />
      <rect x="10" y="10" width="3" height="3" />
    </svg>
  );
}

/**
 * The Dither studio (ADR 0031: moved here from /resources). A button in the sidebar foot opens it as
 * a pop-up, the same way the Display panel opens, so the tool is one tap away on every page.
 */
export function StudioPanel() {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, wrap, button);

  return (
    <div className="studio-wrap" ref={wrap}>
      <button
        ref={button}
        type="button"
        className="foot-tool"
        aria-expanded={open}
        aria-controls="studio-pop"
        onClick={() => setOpen((v) => !v)}
      >
        <StudioIcon />
        Studio
      </button>
      {open && (
        <div className="display-pop studio-pop" id="studio-pop" role="dialog" aria-label="Dither studio">
          <b className="studio-title">Dither studio</b>
          <DitherStudio />
        </div>
      )}
    </div>
  );
}
