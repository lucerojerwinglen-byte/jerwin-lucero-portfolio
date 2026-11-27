import type { Metadata } from "next";
import { services } from "@/content/home/pages";
import { PageShell } from "@/components/shell/Pages";
import { Services } from "@/components/shell/Pages2";
import { Inquiry } from "@/components/shell/Inquiry";

// The reference's Services page, under Jerwin's own name for it (ADR 0008).
export const metadata: Metadata = { title: "Consulting", description: "Work with Jerwin: send a project inquiry." };

export default function ConsultingPage() {
  return (
    <PageShell
      title="Consulting"
      lede="Freelance and side projects: tell me what you need and I'll reply within a day (UTC+8)."
    >
      <section className="stack-v gap-16">
        <h2 className="label">What I offer</h2>
        <Services items={services} />
      </section>
      <Inquiry />
    </PageShell>
  );
}
