"use client";

import { useState } from "react";
import { PixelArt, type ArtKind } from "./PixelArt";

/*
 * The Services page's list (2026-12-01, his pick "minimal"): the homepage's seven pixel cards,
 * two per row, all at once. Nothing moves on its own; pointing at a card plays its drawing,
 * as on the homepage. No prices: he quotes per project.
 */

export function ServiceCards({ items }: { items: { kind: ArtKind; title: string; body: string }[] }) {
  const [hot, setHot] = useState<number | null>(null);
  return (
    <div className="svc-grid">
      {items.map((s, i) => (
        <article
          className={`svc-card${hot === i ? " hot" : ""}`}
          key={s.title}
          onPointerEnter={() => setHot(i)}
          onPointerLeave={() => setHot(null)}
        >
          <span className="svc-cover">
            <PixelArt kind={s.kind} play={hot === i} />
          </span>
          <span className="svc-text">
            <h3>{s.title}</h3>
            <p>{s.body}</p>
          </span>
        </article>
      ))}
    </div>
  );
}
