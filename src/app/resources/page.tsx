import type { Metadata } from "next";
import { toolsIUse } from "@/content/home/home";
import { brainFiles } from "@/lib/shell/brain";
import { PageShell } from "@/components/shell/Pages";
import { Folder } from "@/components/shell/Folder";
import { Logo } from "@/components/home/Logo";

export const metadata: Metadata = {
  title: "Resources",
  description: "The tools Jerwin uses, and the documents this site is built from.",
};

export default function ResourcesPage() {
  return (
    <PageShell title="Resources" lede="The tools I use every day, and the documents this site is built from.">
      <section className="stack-v gap-16">
        <div className="section-head">
          <h2 className="label">Tools I use</h2>
          <span className="count">{String(toolsIUse.length).padStart(2, "0")}</span>
        </div>
        <div className="stack-v">
          {toolsIUse.map((t) => (
            <div className="row tool-row" key={t}>
              <span className="row-body">
                <Logo name={t} />
              </span>
            </div>
          ))}
        </div>
      </section>
      <section className="stack-v gap-16">
        <h2 className="label">How this site is built</h2>
        <div className="stack-v">
          <Folder
            title="This site's project brain"
            sub="The decisions, glossary and working rules behind this portfolio"
            files={brainFiles()}
          />
        </div>
      </section>
    </PageShell>
  );
}
