import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { toolsIUse } from "@/content/home/home";
import { channels } from "@/content/home/guides";
import { PageShell } from "@/components/shell/Pages";
import { Logo } from "@/components/home/Logo";

export const metadata: Metadata = {
  title: "Resources",
  description: "The tools Jerwin uses and the channels he learns from.",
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

// ADR 0031 (2026-12-02): tools first and moving, channels with their own photos. Round 5 (ADR 0034):
// the two guides are gone. The Dither studio moved to the sidebar foot.
export default function ResourcesPage() {
  return (
    <PageShell title="Resources" lede="Things I’ve made and learned that you can use.">
      <section className="stack-v gap-16" aria-labelledby="res-tools">
        <Head id="res-tools" title="Tools I use" tag={String(toolsIUse.length).padStart(2, "0")} />
        <Belt />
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
