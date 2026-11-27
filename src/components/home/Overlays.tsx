"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, X } from "lucide-react";
import { TypingTest } from "@/components/web/TypingTest";

/** Owns the Alt+J typing test. */
export function Overlays() {
  const [open, setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);

  const close = useCallback(() => setOpen(false), []);

  // Give focus back only after the overlay has unmounted: its cleanup is what lifts `inert`
  // from the page, and the browser refuses to focus an inert element.
  useEffect(() => {
    if (open || !opener.current) return;
    opener.current.focus?.();
    opener.current = null;
  }, [open]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (e.altKey && k === "j") {
        e.preventDefault();
        setOpen((was) => {
          if (!was) opener.current = document.activeElement as HTMLElement | null;
          return true;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return open ? <Typing onClose={close} /> : null;
}

/** A real modal: the page behind is `inert` (no focus, no clicks, hidden from screen readers) until it closes. */
function Modal({ label, onClose, children }: { label: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const behind = [...document.querySelectorAll<HTMLElement>(".mobile-bar, .sidebar, .main")];
    behind.forEach((el) => (el.inert = true));
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      behind.forEach((el) => (el.inert = false));
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);
  return (
    <div className="overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="panel" role="dialog" aria-modal="true" aria-label={label}>
        {children}
      </div>
    </div>
  );
}

function Typing({ onClose }: { onClose: () => void }) {
  return (
    <Modal label="Typing test" onClose={onClose}>
      <header>
        <Keyboard className="ico" aria-hidden="true" />
        <span style={{ flex: 1 }} className="mono">
          typing test
        </span>
        <button type="button" className="close" onClick={onClose} aria-label="Close (Esc)" title="Close (Esc)">
          <X className="ico" aria-hidden="true" />
        </button>
      </header>
      <div className="body">
        <TypingTest />
      </div>
    </Modal>
  );
}
