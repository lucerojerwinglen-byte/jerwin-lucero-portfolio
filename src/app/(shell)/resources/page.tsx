import type { Metadata } from "next";
import { ArrowUpRight, Download, SquareSlash } from "lucide-react";
import { toolsIUse } from "@/content/home/home";
import { ownSkills, setupFiles } from "@/content/home/resources";
import { brainFiles, setupFile } from "@/lib/shell/brain";
import { displayName, requireLogo } from "@/lib/logos";
import { PageShell } from "@/components/shell/Pages";
import { Folder } from "@/components/shell/Folder";
import { LogoMark } from "@/components/home/Logo";

export const metadata: Metadata = {
  title: "Resources",
  description: "The tools Jerwin uses, the Claude Code skills he wrote, and the setup behind every project.",
};

/** A group heading with its count, like the other list pages. */
function Head({ id, title, count }: { id: string; title: string; count: number }) {
  return (
    <div className="section-head">
      <h2 className="label" id={id}>
        {title}
      </h2>
      <span className="count">{String(count).padStart(2, "0")}</span>
    </div>
  );
}

// 2026-12-01 (ADR 0022): modeled on marwieang.com/resources. His calls on the draft: tools by name
// only, no closing card.
export default function ResourcesPage() {
  return (
    <PageShell title="Resources" lede="Tools, skills and files I use to build.">
      <section className="stack-v gap-16" aria-labelledby="res-tools">
        <Head id="res-tools" title="Tools I use" count={toolsIUse.length} />
        <div className="stack-v">
          {toolsIUse.map((t) => (
            <div className="row" key={t}>
              <span className="link-tile res-logo" aria-hidden="true">
                <LogoMark spec={requireLogo(t)} label={displayName(t)} />
              </span>
              <span className="row-body">
                <span className="row-title">{displayName(t)}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      <section className="stack-v gap-16" aria-labelledby="res-skills">
        <Head id="res-skills" title="Skills I use" count={ownSkills.length + 1} />
        <div className="stack-v">
          {ownSkills.map((s) => (
            <a className="row" key={s.name} href={`/resources/skills/${s.name}.md`} download>
              <span className="link-tile" aria-hidden="true">
                <SquareSlash size={18} />
              </span>
              <span className="row-body">
                <span className="row-title res-cmd">/{s.name}</span>
                <span className="row-sub">{s.note}</span>
              </span>
              <span className="row-tag res-act">
                <Download size={13} aria-hidden="true" /> .md
              </span>
            </a>
          ))}
          <a className="row" href="https://github.com/mattpocock/skills" target="_blank" rel="noreferrer">
            <span className="link-tile" aria-hidden="true">
              <SquareSlash size={18} />
            </span>
            <span className="row-body">
              <span className="row-title">Matt Pocock’s skills</span>
              <span className="row-sub">The ones I borrow: grilling, TDD, code review, codebase design (MIT licence)</span>
            </span>
            <span className="row-tag">
              <ArrowUpRight size={14} aria-hidden="true" />
            </span>
          </a>
        </div>
      </section>

      <section className="stack-v gap-16" aria-labelledby="res-setup">
        <Head id="res-setup" title="My setup" count={setupFiles.length + 1} />
        <div className="stack-v">
          {setupFiles.map((f) => (
            <Folder key={f.file} title={f.title} sub={f.note} files={[setupFile(f.file)]} action="View file" />
          ))}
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
