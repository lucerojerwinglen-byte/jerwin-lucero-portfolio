"use client";

import { useState } from "react";

/**
 * A teaser list: the first `show` children stand on their own, the next two are
 * ghosted underneath so you can see there is more, and the button reveals the rest.
 *
 * The ghosted rows are `aria-hidden` and untabbable while collapsed, so the
 * keyboard and a screen reader never land on something the eye reads as decoration.
 */
export function MoreRows({ show, children }: { show: number; children: React.ReactNode[] }) {
  const [open, setOpen] = useState(false);
  const rows = children.filter(Boolean);
  const hidden = rows.length - show;

  if (hidden <= 0) return <div className="stack-v">{rows}</div>;

  return (
    <>
      <div className="stack-v">
        {open
          ? rows
          : rows.slice(0, show + 2).map((row, i) =>
              i < show ? (
                row
              ) : (
                <div className="row-faded" aria-hidden="true" key={`faded-${i}`}>
                  {row}
                </div>
              ),
            )}
      </div>
      {!open && (
        <button type="button" className="more-btn" aria-expanded={false} onClick={() => setOpen(true)}>
          + {hidden} more
        </button>
      )}
    </>
  );
}

/**
 * The rest of a list of bullets, behind a "+ N more" link.
 *
 * Height is animated with `grid-template-rows: 0fr → 1fr`, so nothing has to be
 * measured in JS and the row can hold any amount of text.
 */
export function MoreBullets({ rest }: { rest: string[] }) {
  const [open, setOpen] = useState(false);
  if (rest.length === 0) return null;

  return (
    <>
      <div className="collapse" data-open={open} inert={!open}>
        <div>
          <ul className="bullets" style={{ paddingTop: 10 }}>
            {rest.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      </div>
      <button
        type="button"
        className="collapse-btn"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? "− less" : `+ ${rest.length} more`}
      </button>
    </>
  );
}
