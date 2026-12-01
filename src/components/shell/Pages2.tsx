// Pieces for the pages built on the reference's layouts (ADR 0008): placeholder-aware
// cards for gear. Data: content/home/pages.ts. (/services lists the homepage services since
// 2026-12-01: ServiceCards.tsx.)
// While a list is empty, its slots show: the real component, dashed, reading "… slot".
import { HardDrive } from "lucide-react";
import { SLOTS, type GearItem } from "@/content/home/pages";
import { GearImage } from "./GearImage";

/** n placeholder indexes, used while a list is empty. */
const slots = (n: number) => Array.from({ length: n }, (_, i) => i);

export function GearGrid({ items }: { items: GearItem[] }) {
  return (
    <div className="gear-grid">
      {items.length
        ? items.map((g) => (
            <div className="gear-card" key={g.name}>
              <div className="gear-image">
                {g.image ? <GearImage src={g.image} alt={g.name} /> : <HardDrive size={36} aria-hidden="true" />}
              </div>
              <div className="gear-text">
                <span className="gear-name">{g.name}</span>
                <span className="gear-detail">{g.detail}</span>
              </div>
            </div>
          ))
        : slots(SLOTS.gear).map((i) => (
            <div className="gear-card slot" key={i}>
              <div className="gear-image">
                <HardDrive size={36} aria-hidden="true" />
              </div>
              <div className="gear-text">
                <span className="gear-name">Gear slot</span>
                <span className="gear-detail">Coming soon.</span>
              </div>
            </div>
          ))}
    </div>
  );
}
