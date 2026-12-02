import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { toolsIUse } from "@/content/home/home";
import { channels, rolloutSteps, zeroGuide } from "@/content/home/guides";
import { PageShell } from "@/components/shell/Pages";
import { DitherStudio } from "@/components/shell/DitherStudio";
import { Logo } from "@/components/home/Logo";

export const metadata: Metadata = {
  title: "Resources",
  description: "Guides, a dither tool, the tools Jerwin uses and the channels he learns from.",
};

/** A group heading with its count or kind, like the other list pages. */
function Head({ id, title, tag }: { id: string; title: string; tag: string }) {
  return (
    <div className="section-head">
      <h2 className="label" id={id}>
        {title}
      </h2>
      <span className="count">{tag}</span>
    </div>
  );
}

// 2026-12-02 (ADR 0026, replaces ADR 0022): Jerwin kept four groups and added channels; the two
// groups about his own skills and setup files are gone.
export default function ResourcesPage() {
  return (
    <PageShell title="Resources" lede="Things I’ve made and learned that you can use.">
      <section className="stack-v gap-16" aria-labelledby="res-zero">
        <Head id="res-zero" title="Ship an app for $0/month" tag="guide" />
        <div className="stack-v">
          {zeroGuide.map((g) => (
            <div className="kv" key={g.label}>
              <span>{g.label}</span>
              <span>{g.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="stack-v gap-16" aria-labelledby="res-rollout">
        <Head id="res-rollout" title="Rollout checklist for an internal tool" tag={`${rolloutSteps.length} steps`} />
        <ol className="about-path">
          {rolloutSteps.map((s, i) => (
            <li key={s.title}>
              <time>Step {i + 1}</time>
              <span className="about-dot" aria-hidden="true" />
              <div>
                <b>{s.title}</b>
                <span>{s.text}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="stack-v gap-16" aria-labelledby="res-dither">
        <Head id="res-dither" title="Dither studio" tag="tool" />
        <DitherStudio />
      </section>

      <section className="stack-v gap-16" aria-labelledby="res-tools">
        <Head id="res-tools" title="Tools I use" tag={String(toolsIUse.length).padStart(2, "0")} />
        <div className="chips">
          {toolsIUse.map((t) => (
            <Logo key={t} name={t} className="chip chip-light" />
          ))}
        </div>
      </section>

      <section className="stack-v gap-16" aria-labelledby="res-channels">
        <Head id="res-channels" title="Informative channels" tag={String(channels.length).padStart(2, "0")} />
        <div className="link-grid link-list">
          {channels.map((c) => (
            <a className="link-card" href={c.href} target="_blank" rel="noreferrer" key={c.name}>
              <span className="link-art" aria-hidden="true">
                {/* eslint-disable-next-line @next/next/no-img-element -- dithered pixel art: must not be resampled */}
                <img className="link-glyph art" src={`/images/art/letter-${c.letter}.png`} alt="" loading="lazy" />
              </span>
              <span className="link-body">
                <b>{c.name}</b>
                <span>{c.note}</span>
              </span>
              <ArrowUpRight className="link-go" size={14} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
