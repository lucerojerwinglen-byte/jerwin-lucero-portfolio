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
          <div className="stack-v">
            {g.items.map(({ label, sub, href, Icon, brand }) => (
              <a className="row" href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noreferrer" key={href}>
                <span className={`link-tile${brand ? " link-brand" : ""}`} aria-hidden="true">
                  {brand ? (
                    <svg viewBox="0 0 24 24" fill="currentColor">
                      <path d={brand.path} />
                    </svg>
                  ) : (
                    <Icon size={18} />
                  )}
                </span>
                <span className="row-body">
                  <span className="row-title">{label}</span>
                  <span className="row-sub">{sub}</span>
                </span>
                <span className="row-tag">
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </section>
      ))}
    </PageShell>
  );
}
