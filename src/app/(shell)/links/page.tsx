import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { LINKS } from "@/content/home/links";
import { PageShell } from "@/components/shell/Pages";

export const metadata: Metadata = { title: "Links", description: "Everywhere to find Jerwin and his work." };

export default function LinksPage() {
  return (
    <PageShell title="Links" lede="Everywhere to find me and my work.">
      {LINKS.map((g) => (
        <section className="stack-v gap-16" key={g.title}>
          <div className="section-head">
            <h2 className="label">{g.title}</h2>
            <span className="count">{String(g.items.length).padStart(2, "0")}</span>
          </div>
          <div className="link-grid">
            {g.items.map(({ label, sub, href, art, cover }) => (
              <a className="link-card" href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" key={href}>
                <span className="link-art" aria-hidden="true">
                  {/* eslint-disable-next-line @next/next/no-img-element -- dithered pixel art: must not be resampled */}
                  <img className={cover ? "link-cover" : "link-glyph art"} src={art} alt="" loading="lazy" />
                </span>
                <span className="link-body">
                  <b>{label}</b>
                  <span>{sub}</span>
                </span>
                <ArrowUpRight className="link-go" size={14} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      ))}
    </PageShell>
  );
}
