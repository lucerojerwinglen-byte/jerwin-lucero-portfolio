"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useDismiss } from "@/components/shell/useDismiss";
import { applyDisplay, loadDisplay, saveDisplay, type Display } from "@/lib/home/display";
import { safeLocalStorage } from "@/lib/home/storage";

const options: [keyof Display, string][] = [
  ["largerText", "Larger text"],
  ["reduceMotion", "Reduce motion"],
  ["readableFont", "Readable font"],
];

/** Accessibility panel (ADR 0007): the Display button in the sidebar foot (labelled since ADR 0031). */
export function DisplayPanel() {
  const [open, setOpen] = useState(false);
  const [display, setDisplay] = useState<Display | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  // Settings live in the browser only; read them after mount (the boot script already applied them).
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setDisplay(loadDisplay(safeLocalStorage())), []);

  const close = useCallback(() => setOpen(false), []);
  useDismiss(open, close, wrap, button);

  const toggle = (key: keyof Display) => {
    if (!display) return;
    const next = { ...display, [key]: !display[key] };
    setDisplay(next);
    applyDisplay(document.documentElement, next);
    saveDisplay(safeLocalStorage(), next);
  };

  return (
    <div className="display" ref={wrap}>
      <button
        ref={button}
        type="button"
        className="foot-tool"
        aria-expanded={open}
        aria-controls="display-pop"
        onClick={() => setOpen((v) => !v)}
      >
        <b className="foot-aa" aria-hidden="true">
          Aa
        </b>
        Display
      </button>
      {open && (
        <div className="display-pop" id="display-pop" role="group" aria-label="Accessibility">
          {options.map(([key, label]) => (
            <button key={key} type="button" role="switch" aria-checked={display?.[key] ?? false} onClick={() => toggle(key)}>
              {label}
              <span className="track" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
