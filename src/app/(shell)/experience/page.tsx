import type { Metadata } from "next";
import { ExperienceList, PageShell } from "@/components/shell/Pages";

export const metadata: Metadata = { title: "Experience", description: "Where Jerwin has worked and what he did there." };

export default function ExperiencePage() {
  return (
    <PageShell title="Experience" lede="Where I’ve worked and what I did there.">
      <ExperienceList />
    </PageShell>
  );
}
