import type { Metadata } from "next";
import { skills } from "@/content/data/skills";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { toolsIUse } from "@/content/home/home";
import { displayName } from "@/lib/logos";
import { PageShell } from "@/components/shell/Pages";
import { Logo } from "@/components/home/Logo";
import { StackUsage, type Place, type StackGroup } from "@/components/shell/StackUsage";

export const metadata: Metadata = { title: "Stack", description: "What I build with, and where each one shows up." };

/** A skills.ts `usedIn` id → the project or job it names (stack-certs-pages.test.ts keeps them real). */
function place(id: string): Place {
  const p = projects.find((x) => x.slug === id);
  if (p) return { kind: "project", id, label: p.title };
  const job = experience.find((x) => x.id === id);
  if (job) return { kind: "job", id, label: job.org };
  throw new Error(`skills.ts usedIn: "${id}" is neither a project nor a job`);
}

const groups: StackGroup[] = [
  ...skills.map((g) => ({
    category: g.category,
    items: g.items.map((s) => ({ name: s.name, label: displayName(s.name), logo: <Logo name={s.name} />, used: (s.usedIn ?? []).map(place) })),
  })),
  { category: "Tools I use", items: toolsIUse.map((t) => ({ name: t, label: displayName(t), logo: <Logo name={t} />, used: [] })) },
];
const total = groups.reduce((n, g) => n + g.items.length, 0);

// 2026-12-01 (ADR 0019): his pick "Where I used it": chip rows, and picking a tool shows the
// projects and jobs it was used in.
export default function StackPage() {
  return (
    <PageShell title="Stack" lede={`${total} languages, frameworks and tools.`}>
      <StackUsage groups={groups} />
    </PageShell>
  );
}
