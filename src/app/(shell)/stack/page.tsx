import type { Metadata } from "next";
import { skills } from "@/content/data/skills";
import { toolsIUse } from "@/content/home/home";
import { PageShell } from "@/components/shell/Pages";
import { Logo } from "@/components/home/Logo";

export const metadata: Metadata = { title: "Stack", description: "What I build with, and where each one shows up." };

const total = skills.reduce((n, g) => n + g.items.length, 0) + toolsIUse.length;

export default function StackPage() {
  return (
    <PageShell title="Stack" lede={`${total} languages, frameworks and tools.`}>
      <div className="stack-grid">
        {skills.map((g) => (
          <section className="stack-v gap-16" key={g.category}>
            <div className="section-head">
              <h2 className="label">{g.category}</h2>
              <span className="count">{String(g.items.length).padStart(2, "0")}</span>
            </div>
            <div className="stack-list">
              {g.items.map((s) => {
                return (
                  <div className="row" key={s.name}>
                    <span className="row-body">
                      <Logo name={s.name} />
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
        <section className="stack-v gap-16">
          <div className="section-head">
            <h2 className="label">Tools I use</h2>
            <span className="count">{String(toolsIUse.length).padStart(2, "0")}</span>
          </div>
          <div className="stack-list">
            {toolsIUse.map((t) => (
              <div className="row" key={t}>
                <span className="row-body">
                  <Logo name={t} />
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}
