import type { Metadata } from "next";
import { webinars } from "@/content/home/pages";
import { PageShell } from "@/components/shell/Pages";
import { Webinars } from "@/components/shell/Pages2";

export const metadata: Metadata = { title: "Webinars", robots: { index: webinars.length > 0 } };

export default function WebinarsPage() {
  return (
    <PageShell title="Webinars">
      <section className="stack-v gap-16">
        <h2 className="label">Past</h2>
        <Webinars items={webinars} />
      </section>
    </PageShell>
  );
}
