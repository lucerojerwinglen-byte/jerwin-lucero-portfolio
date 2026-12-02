import type { Metadata } from "next";
import { skills } from "@/content/data/skills";
import { toolsIUse } from "@/content/home/home";
import { PageShell } from "@/components/shell/Pages";
import { Logo } from "@/components/home/Logo";
import { StackChips, type StackGroup } from "@/components/shell/StackChips";

export const metadata: Metadata = { title: "Stack", description: "The languages, frameworks and tools Jerwin builds with." };

const groups: StackGroup[] = [
  ...skills.map((g) => ({ category: g.category, items: g.items.map((s) => ({ name: s.name, logo: <Logo name={s.name} /> })) })),
  { category: "Tools I use", items: toolsIUse.map((t) => ({ name: t, logo: <Logo name={t} /> })) },
];
const total = groups.reduce((n, g) => n + g.items.length, 0);

// ADR 0024 (2026-12-02): back to plain chip rows, with motion. The "where I used it" panel is gone.
export default function StackPage() {
  return (
    <PageShell title="Stack" lede={`${total} languages, frameworks and tools.`}>
      <StackChips groups={groups} />
    </PageShell>
  );
}
