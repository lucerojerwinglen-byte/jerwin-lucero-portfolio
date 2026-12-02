import type { Metadata } from "next";
import { stackLayers, stackTotal } from "@/content/home/stack-layers";
import { PageShell } from "@/components/shell/Pages";
import { LogoMark } from "@/components/home/Logo";
import { StackLayers, type Plate } from "@/components/shell/StackLayers";
import { displayName, requireLogo } from "@/lib/logos";

export const metadata: Metadata = { title: "Stack", description: "The languages, frameworks and tools Jerwin builds with." };

// ADR 0031 (2026-12-02): the stack is plates stacked in 3D; the title highlights STACK.
const plates: Plate[] = stackLayers.map((l) => ({
  id: l.id,
  name: l.name,
  blurb: l.blurb,
  items: l.items.map((name) => ({ name, logo: <LogoMark spec={requireLogo(name)} label={displayName(name)} /> })),
}));

export default function StackPage() {
  return (
    <PageShell
      title={
        <>
          Tech{" "}
          <mark className="stack-mark">
            <span>STACK</span>
          </mark>
        </>
      }
      lede={`${stackTotal} languages, frameworks and tools, one layer on top of the next.`}
    >
      <StackLayers plates={plates} />
    </PageShell>
  );
}
