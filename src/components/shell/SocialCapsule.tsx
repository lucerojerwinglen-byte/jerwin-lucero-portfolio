"use client";

import { useState } from "react";
import { Mail } from "lucide-react";

export type SocialItem = { label: string; handle: string; href: string; path?: string };

/*
 * The socials under the hero photo (ADR 0031, his pick "sliding highlight"): one slim glass
 * capsule, small icons, and a single highlight that glides to whichever icon you point at or tab
 * to. A line under it names the account. One moving part, nothing else flashes.
 */
export function SocialCapsule({ items }: { items: SocialItem[] }) {
  const [at, setAt] = useState<number | null>(null);
  const shown = at === null ? null : items[at];

  return (
    <nav className="soc-cap" aria-label="Social links" onPointerLeave={() => setAt(null)}>
      <div className="soc-pill">
        <span
          className="soc-hi"
          aria-hidden="true"
          style={{ transform: `translateX(${(at ?? 0) * 38}px)`, opacity: at === null ? 0 : 1 }}
        />
        {items.map((l, i) => (
          <a
            key={l.label}
            className="soc-btn"
            href={l.href}
            aria-label={l.label}
            onPointerEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onBlur={() => setAt(null)}
            {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
          >
            {l.path ? (
              <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d={l.path} />
              </svg>
            ) : (
              <Mail aria-hidden="true" />
            )}
          </a>
        ))}
      </div>
      <p className="soc-note" aria-hidden="true">
        {shown ? (
          <span key={shown.label}>
            <b>{shown.label}</b> {shown.handle}
          </span>
        ) : null}
      </p>
    </nav>
  );
}
