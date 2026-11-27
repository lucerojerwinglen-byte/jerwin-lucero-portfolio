import type { Metadata } from "next";
import { services } from "@/content/home/pages";
import { PageShell } from "@/components/shell/Pages";
import { Services } from "@/components/shell/Pages2";
import { Inquiry } from "@/components/shell/Inquiry";

// The reference's Services page (ADR 0008), called Services since #26.
export const metadata: Metadata = { title: "Services", description: "Work with Jerwin: send a project inquiry." };

export default function ServicesPage() {
  return (
    <PageShell title="Services" lede="Freelance and side projects: tell me what you need and I'll reply within a day.">
      <section className="stack-v gap-16">
        <h2 className="label">What I offer</h2>
        <Services items={services} />
      </section>
      <Inquiry />
    </PageShell>
  );
}
