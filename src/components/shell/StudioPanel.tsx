"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { DitherStudio } from "./DitherStudio";
import { useDismiss } from "./useDismiss";

/** A tiny dithered checker, the Studio button's icon. */
function StudioIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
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
 * The Dither studio (ADR 0031: moved here from /resources). The Studio button in the sidebar foot
 * opens it as a centred window over a dimmed page (2026-12-03), drawn into <body> through a portal
 * so the sidebar card's clipping can't trap it. Escape, the close button or a press on the dimmed
 * page closes it, and focus goes back to the Studio button.
 */
export function StudioPanel() {
  const [open, setOpen] = useState(false);
  const card = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const closeBtn = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, card, button);
  useEffect(() => {
    if (open) closeBtn.current?.focus();
  }, [open]);

  return (
    <>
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
      {open &&
        createPortal(
          <div className="studio-backdrop">
            <div ref={card} className="studio-modal" id="studio-pop" role="dialog" aria-modal="true" aria-labelledby="studio-title">
              <div className="studio-head">
                <b id="studio-title">Dither studio</b>
                <button
                  ref={closeBtn}
                  type="button"
                  className="studio-x"
                  aria-label="Close"
                  onClick={() => {
                    close();
                    button.current?.focus();
                  }}
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M4 4l8 8M12 4l-8 8" />
                  </svg>
                </button>
              </div>
              <DitherStudio />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
