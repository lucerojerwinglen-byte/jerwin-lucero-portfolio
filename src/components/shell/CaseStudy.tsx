// Project sheets (ADR 0007): one case-study body, shown in a sheet (click inside the
// site) or as a full page (cold link). Re-skinned by ADR 0008.
import { ArrowUpRight, Code2, Lock } from "lucide-react";
import { projectSheet } from "@/lib/home/sheets";
import { projectStatus, publicLiveUrl } from "@/lib/home/status";
import { FlowDiagram } from "@/components/home/FlowDiagram";
import { Logo } from "@/components/home/Logo";
import { gallery } from "@/content/home/gallery";
import { Gallery } from "./Gallery";

/** The case study itself. Server component; the same markup in the sheet and on the page. */
export function CaseStudy({ slug, lede = true }: { slug: string; lede?: boolean }) {
  const sheet = projectSheet(slug);
  if (!sheet) return null;
  const { project: p, caseStudy } = sheet;
  const status = projectStatus(p);
  const live = publicLiveUrl(p);

  return (
    <div className="stack-v gap-24">
      {lede && <p className="lead">{p.description}</p>}

      <div className="client">
        <span className="row-body">
          <span className="row-title">
            {p.internal && <Lock size={12} aria-hidden="true" style={{ display: "inline", marginRight: 4 }} />}
            {status}
          </span>
          <span className="row-sub">
            {[p.context, p.year].filter(Boolean).join(" · ")}
          </span>
        </span>
        {live && (
          <a className="row-tag underline" href={live} target="_blank" rel="noreferrer">
            Live site ↗
          </a>
        )}
      </div>

      {gallery[slug] && <Gallery shots={gallery[slug]} note="Laptop and phone, as the live site looks today." />}

      {caseStudy ? (
        <div className="stack-v">
          <div className="kv">
            <span>The problem</span>
            <span>{caseStudy.problem}</span>
          </div>
          <div className="kv">
            <span>What I built</span>
            <span>{caseStudy.built}</span>
          </div>
          <div className="kv">
            <span>How I proved it</span>
            <span>{caseStudy.proved}</span>
          </div>
        </div>
      ) : (
        p.details && <p className="row-sub">{p.details}</p>
      )}

      {/* CPT Tools has no screenshots (they're the employer's), so a drawing of public facts stands in. */}
      {slug === "team-ops-suite" && <FlowDiagram />}

      {p.note && (
        <p className="serif" style={{ color: "var(--muted)", fontSize: "calc(15px * var(--text-scale))" }}>
          {p.note}
        </p>
      )}

      <div className="chips">
        {p.tags.map((t) => (
          <Logo key={t} name={t} className="chip chip-light" />
        ))}
      </div>

      {(live || p.repoUrl) && (
        <div className="chips">
          {live && (
            <a className="btn btn-dark btn-sm" href={live} target="_blank" rel="noreferrer">
              Open it
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          )}
          {p.repoUrl && (
            <a className="btn btn-light btn-sm" href={p.repoUrl} target="_blank" rel="noreferrer">
              <Code2 size={14} aria-hidden="true" />
              Code
            </a>
          )}
        </div>
      )}
    </div>
  );
}
