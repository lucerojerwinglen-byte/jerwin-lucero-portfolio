"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";

/*
 * /stack, "Where I used it" (2026-12-01, ADR 0019). One row per group, every tool as a logo
 * chip. A tool that shows up in his projects or jobs is a button (marked with a dot); picking
 * it lists those places under its row, each linking to its case study or to Experience. Tools
 * with nowhere to point stay plain chips, so nothing needs a made-up line.
 *
 * The logos are drawn on the server and passed in as `logo`, so the large logo library never
 * ships to the browser.
 */

export type Place = { kind: "project" | "job"; id: string; label: string };
export type StackItem = { name: string; label: string; logo: ReactNode; used: Place[] };
export type StackGroup = { category: string; items: StackItem[] };

const href = (p: Place) => (p.kind === "project" ? `/projects/${p.id}` : "/experience");

export function StackUsage({ groups }: { groups: StackGroup[] }) {
  // Start with the first tool that has somewhere to point, so the idea shows at a glance.
  const first = groups.flatMap((g) => g.items).find((i) => i.used.length)?.name ?? null;
  const [picked, setPicked] = useState<string | null>(first);

  return (
    <div className="su">
      {groups.map((g) => {
        const open = g.items.find((i) => i.name === picked && i.used.length);
        return (
          <section className="su-row" key={g.category} aria-label={g.category}>
            <h2 className="su-lab">
              {g.category} <b>{g.items.length}</b>
            </h2>
            <div className="su-chips">
              {g.items.map((i) =>
                i.used.length ? (
                  <button
                    key={i.name}
                    type="button"
                    className="su-chip su-pick"
                    aria-pressed={i.name === picked}
                    onClick={() => setPicked(i.name === picked ? null : i.name)}
                  >
                    {i.logo}
                    <span className="su-dot" aria-hidden="true" />
                  </button>
                ) : (
                  <span key={i.name} className="su-chip">
                    {i.logo}
                  </span>
                ),
              )}
            </div>
            <p className="su-used" aria-live="polite">
              {open && (
                <>
                  <b>{open.label}</b> in{" "}
                  {open.used.map((p, k) => (
                    <span key={p.id}>
                      {k > 0 && " · "}
                      <Link href={href(p)}>{p.label}</Link>
                    </span>
                  ))}
                </>
              )}
            </p>
          </section>
        );
      })}
    </div>
  );
}
