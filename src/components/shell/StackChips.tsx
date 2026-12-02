import type { CSSProperties, ReactNode } from "react";

/*
 * /stack (ADR 0024, replaces the pick-to-see-where-I-used-it panel of ADR 0019): one row per group,
 * every tool a plain logo chip. Chips rise in one after another, spring up on hover and press
 * down on click-and-hold. Nothing is clickable, so there is nothing to explain.
 *
 * The logos are drawn on the server and passed in as `logo`, so the large logo library never
 * ships to the browser. This is a server component for that reason too.
 */

export type StackItem = { name: string; logo: ReactNode };
export type StackGroup = { category: string; items: StackItem[] };

export function StackChips({ groups }: { groups: StackGroup[] }) {
  let n = 0;
  return (
    <div className="su">
      {groups.map((g) => (
        <section className="su-row" key={g.category} aria-label={g.category}>
          <h2 className="su-lab">
            {g.category} <b>{g.items.length}</b>
          </h2>
          <div className="su-chips">
            {g.items.map((i) => (
              <span key={i.name} className="su-chip" style={{ "--d": n++ } as CSSProperties}>
                {i.logo}
              </span>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
