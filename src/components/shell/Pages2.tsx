// Pieces for the pages built on the reference's layouts (ADR 0008): placeholder-aware
// cards for services and gear. Data: content/home/pages.ts.
// While a list is empty, its slots show: the real component, dashed, reading "… slot".
import { HardDrive } from "lucide-react";
import {
  SLOT_ART,
  SLOTS,
  type GearItem,
  type Service,
} from "@/content/home/pages";
import { ServiceArt } from "./ServiceArt";
import { GearImage } from "./GearImage";

/** n placeholder indexes, used while a list is empty. */
const slots = (n: number) => Array.from({ length: n }, (_, i) => i);

export function Services({ items }: { items: Service[] }) {
  return (
    <div className="card-grid">
      {items.length
        ? items.map((s) => (
            <div className="card service" key={s.title}>
              <ServiceArt kind={s.art} />
              <span className="card-title">{s.title}</span>
              <span className="card-price">{s.price}</span>
              <span className="card-body">{s.body}</span>
            </div>
          ))
        : slots(SLOTS.services).map((i) => (
            <div className="card service slot" key={i}>
              <ServiceArt kind={SLOT_ART[i % SLOT_ART.length]} />
              <span className="card-title">Service slot</span>
              <span className="card-body">Coming soon.</span>
            </div>
          ))}
    </div>
  );
}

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
