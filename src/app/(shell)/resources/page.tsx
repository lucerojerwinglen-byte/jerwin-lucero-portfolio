import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { toolsIUse } from "@/content/home/home";
import { channels, rolloutSteps, zeroGuide } from "@/content/home/guides";
import { PageShell } from "@/components/shell/Pages";
import { Logo } from "@/components/home/Logo";

export const metadata: Metadata = {
  title: "Resources",
  description: "The tools Jerwin uses, two guides, and the channels he learns from.",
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

/**
 * Tools I use (ADR 0031): two slow rows of logo chips drifting in opposite directions, edges faded;
 * pointing at them pauses it. The rows are decoration: screen readers get the plain list, and under
 * Reduce motion the rows stop and wrap.
 */
function Belt() {
  const half = Math.ceil(toolsIUse.length / 2);
  const rows = [toolsIUse.slice(0, half), toolsIUse.slice(half)];
  return (
    <div className="belt">
      <ul className="sr-only">
        {toolsIUse.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
      {rows.map((row, r) => (
        <div className={`belt-row${r ? " rev" : ""}`} aria-hidden="true" key={r}>
          {[0, 1].map((copy) => (
            <div className={`belt-track${copy ? " copy" : ""}`} key={copy}>
              {row.map((t) => (
                <Logo key={t} name={t} className="belt-chip" />
              ))}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

// ADR 0031 (2026-12-02): tools first and moving, two clean guide cards, channels with their own
// photos. The Dither studio moved to the sidebar foot.
export default function ResourcesPage() {
  return (
    <PageShell title="Resources" lede="Things I’ve made and learned that you can use.">
      <section className="stack-v gap-16" aria-labelledby="res-tools">
        <Head id="res-tools" title="Tools I use" tag={String(toolsIUse.length).padStart(2, "0")} />
        <Belt />
      </section>

      <section className="stack-v gap-16" aria-labelledby="res-guides">
        <Head id="res-guides" title="Guides" tag="02" />

        <article className="guide" aria-labelledby="res-zero">
          <header className="guide-head">
            <span className="guide-vis guide-coins" aria-hidden="true">
              {[0, 1, 2, 3].map((i) => (
                <i key={i} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </span>
            <div>
              <h3 id="res-zero">Ship an app for $0/month</h3>
              <span className="guide-tag">Hosting, database, CI and checks</span>
            </div>
          </header>
          <div className="stack-v">
            {zeroGuide.map((g) => (
              <div className="kv" key={g.label}>
                <span>{g.label}</span>
                <span>{g.text}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="guide" aria-labelledby="res-rollout">
          <header className="guide-head">
            <span className="guide-vis guide-checks" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <i key={i} style={{ "--i": i } as React.CSSProperties} />
              ))}
            </span>
            <div>
              <h3 id="res-rollout">Rollout checklist for an internal tool</h3>
              <span className="guide-tag">{rolloutSteps.length} steps, from the first demo to the change log</span>
            </div>
          </header>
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
        </article>
      </section>

      <section className="stack-v gap-16" aria-labelledby="res-channels">
        <Head id="res-channels" title="Informative channels" tag={String(channels.length).padStart(2, "0")} />
        <div className="ch-grid">
          {channels.map((c) => (
            <a className="ch-card" href={c.href} target="_blank" rel="noreferrer" key={c.name}>
              <ArrowUpRight className="ch-go" size={14} aria-hidden="true" />
              {/* eslint-disable-next-line @next/next/no-img-element -- a 96px profile photo */}
              <img className="ch-photo" src={c.photo} alt="" width={64} height={64} loading="lazy" />
              <b>{c.name}</b>
              <span>{c.note}</span>
            </a>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
