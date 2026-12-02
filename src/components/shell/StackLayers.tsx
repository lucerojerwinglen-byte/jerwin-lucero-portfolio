"use client";

import { useState, type CSSProperties, type ReactNode } from "react";

export type PlateItem = { name: string; logo: ReactNode };
export type Plate = { id: string; name: string; blurb: string; items: PlateItem[] };

const GAP = 64; // px between plates
const LIFT = 84; // how far the plates above the one you point at rise out of the way

/*
 * The stack as plates stacked in isometric 3D (ADR 0031, his pick "isometric plates"). They drop in
 * one after another. Point at a plate and it lifts, the plates above it step aside, the others dim,
 * and its tiles pop up one by one; point at a tile and the readout beside the stack names it.
 * Tiles can be focused with the keyboard and a tap does the same as a hover on a phone.
 *
 * The logos are drawn on the server and passed in (the logo library never ships to the browser).
 */
export function StackLayers({ plates }: { plates: Plate[] }) {
  const n = plates.length;
  const [on, setOn] = useState<number | null>(null);
  const [tile, setTile] = useState<{ p: number; i: number } | null>(null);

  const readout = tile ? plates[tile.p].items[tile.i] : null;
  const layer = tile ? plates[tile.p] : on !== null ? plates[on] : null;

  return (
    <div className="sl" onPointerLeave={() => { setOn(null); setTile(null); }}>
      <div className="sl-stage">
        <div className="sl-scene" role="list" aria-label="The stack, top layer first">
          {plates.map((p, k) => {
            const lifted = on !== null && k < on ? LIFT : 0;
            const z = (n - 1 - k) * GAP - 90 + lifted + (on === k ? 18 : 0);
            return (
              <div
                key={p.id}
                role="listitem"
                className={`sl-plate${on === k ? " on" : ""}${on !== null && on !== k ? " dim" : ""}`}
                style={{ "--z": `${z}px`, "--k": n - 1 - k } as CSSProperties}
                onPointerEnter={() => setOn(k)}
                onClick={() => setOn(k)}
              >
                <span className="sl-name">
                  <b>{String(k + 1).padStart(2, "0")}</b> {p.name}
                </span>
                <div className="sl-tiles">
                  {p.items.map((it, i) => (
                    <button
                      key={it.name}
                      type="button"
                      className="sl-tile"
                      style={{ "--j": i } as CSSProperties}
                      aria-label={it.name}
                      onPointerEnter={() => setTile({ p: k, i })}
                      onPointerLeave={() => setTile(null)}
                      onFocus={() => { setOn(k); setTile({ p: k, i }); }}
                      onBlur={() => setTile(null)}
                    >
                      {it.logo}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="sl-read" aria-live="polite">
        {readout ? (
          <div className="sl-card" key={`${tile!.p}-${tile!.i}`}>
            <span className="sl-card-logo">{readout.logo}</span>
            <b>{readout.name}</b>
            <span>{layer!.name}</span>
          </div>
        ) : layer ? (
          <div className="sl-card" key={layer.id}>
            <b>{layer.name}</b>
            <span>{layer.blurb}</span>
            <span className="sl-count">{layer.items.length} tools</span>
          </div>
        ) : (
          <div className="sl-card sl-idle">
            <b>Point at a plate</b>
            <span>or a logo</span>
          </div>
        )}
      </aside>
    </div>
  );
}
