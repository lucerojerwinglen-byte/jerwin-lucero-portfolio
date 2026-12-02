"use client";

import Link from "next/link";
import { useState } from "react";

export type PosterItem = {
  slug: string;
  title: string;
  kind: string;
  sentence: string;
  tags: string[];
  cover: string;
  alt: string;
};

/*
 * "More work" on the home page (ADR 0031, his pick: the dark poster): a short list on the left and
 * one project at a time on a poster on the right, so the page stops growing with every project.
 * Pointing at (or tabbing to) a name swaps the poster, its picture dissolving in through the Bayer
 * grain. The covers are light on dark, so the poster stays dark in both themes.
 */
export function WorkPoster({ items }: { items: PosterItem[] }) {
  const [at, setAt] = useState(0);
  const p = items[at];

  return (
    <div className="wp">
      <ul className="wp-list" aria-label="Projects">
        {items.map((it, i) => (
          <li key={it.slug}>
            <button
              type="button"
              className="wp-item"
              aria-current={i === at ? "true" : undefined}
              onPointerEnter={() => setAt(i)}
              onFocus={() => setAt(i)}
              onClick={() => setAt(i)}
            >
              <span className="wp-num">{String(i + 1).padStart(2, "0")}</span>
              {it.title}
            </button>
          </li>
        ))}
      </ul>
      <article className="wp-poster" aria-live="polite">
        {/* key restarts the dissolve each time the project changes */}
        {/* eslint-disable-next-line @next/next/no-img-element -- dithered cover: must not be resampled */}
        <img className="wp-art" key={p.slug} src={p.cover} alt={p.alt} />
        <div className="wp-text">
          <span className="wp-kind">{p.kind}</span>
          <h3>{p.title}</h3>
          <p>{p.sentence}</p>
          <span className="wp-tags">
            {p.tags.slice(0, 3).map((t) => (
              <span key={t}>{t}</span>
            ))}
          </span>
          <Link className="wp-go" href={`/projects/${p.slug}`}>
            See details <span aria-hidden="true">→</span>
          </Link>
        </div>
      </article>
    </div>
  );
}
