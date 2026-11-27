import type { Metadata } from "next";
import { gear, SLOTS } from "@/content/home/pages";
import { PageShell } from "@/components/shell/Pages";
import { GearGrid } from "@/components/shell/Pages2";

export const metadata: Metadata = { title: "Gear", robots: { index: gear.length > 0 } };

export default function GearPage() {
  return (
    <PageShell title="Gear">
      <section className="stack-v gap-16">
        <div className="section-head gear-head">
          <h2 className="label">Setup</h2>
          <span className="count">{String(gear.length || SLOTS.gear).padStart(2, "0")}</span>
        </div>
        <GearGrid items={gear} />
      </section>
    </PageShell>
  );
}
