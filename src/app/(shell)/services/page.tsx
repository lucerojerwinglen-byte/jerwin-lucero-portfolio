import type { Metadata } from "next";
import { offerings } from "@/content/home/home";
import { PageShell } from "@/components/shell/Pages";
import { ServiceCards } from "@/components/shell/ServiceCards";
import { Inquiry } from "@/components/shell/Inquiry";

// The reference's Services page (ADR 0008), called Services since #26. Since 2026-12-01 it lists
// the same seven services as the homepage, as pixel cards, then the inquiry form; no prices
// (his pick "minimal" from a preview).
export const metadata: Metadata = { title: "Services", description: "Work with Jerwin: send a project inquiry." };

export default function ServicesPage() {
  return (
    <PageShell title="Services" lede="Freelance and side projects: tell me what you need and I'll reply within a day.">
      <section className="stack-v gap-16">
        <h2 className="label">What I can build for you</h2>
        <ServiceCards items={offerings} />
      </section>
      <Inquiry />
    </PageShell>
  );
}
