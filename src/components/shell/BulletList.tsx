"use client";

import { useState } from "react";

/**
 * A job's bullets: the first few show, the rest open under "Show N more" (ADR 0024). The rest sit
 * in a height-animated `.fold` (a copy of `.collapse`: Tailwind's own `.collapse` utility sets
 * `visibility: collapse`, which hid the revealed bullets), and are `inert` while closed so
 * keyboard users never tab into hidden text.
 */
export function BulletList({ items, shown = 3 }: { items: string[]; shown?: number }) {
  const [open, setOpen] = useState(false);
  const rest = items.slice(shown);
  return (
    <>
      <ul className="bullets">
        {items.slice(0, shown).map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      {rest.length > 0 && (
        <>
          <div className="fold" data-open={open} inert={!open}>
            <ul className="bullets bullets-rest">
              {rest.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
          <button type="button" className="collapse-btn" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
            {open ? "Show less" : `Show ${rest.length} more`}
          </button>
        </>
      )}
    </>
  );
}
