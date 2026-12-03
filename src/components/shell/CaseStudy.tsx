// Project sheets (ADR 0007): one case-study body, shown in a sheet (click inside the
// site) or as a full page (cold link). Round 5 (ADR 0034): pictures first, three short rows, no scrolling.
import { ArrowUpRight, Code2, Lock } from "lucide-react";
import { projectSheet } from "@/lib/home/sheets";
import { projectStatus, publicLiveUrl } from "@/lib/home/status";
import { FlowDiagram } from "@/components/home/FlowDiagram";
import { Logo } from "@/components/home/Logo";
import { gallery, carouselShots } from "@/content/home/gallery";
import { Gallery } from "./Gallery";

/** The case study itself. Server component; the same markup in the sheet and on the page. */
export function CaseStudy({ slug, lede = true }: { slug: string; lede?: boolean }) {
  const sheet = projectSheet(slug);
  if (!sheet) return null;
  const { project: p, caseStudy } = sheet;
  const status = projectStatus(p);
  const live = publicLiveUrl(p);
  // CPT Tools shows its diagram in the picture's place (no screenshots of the employer's app yet).
  const shots = gallery[slug] ?? (slug !== "team-ops-suite" && carouselShots[slug] ? [carouselShots[slug]] : null);

  return (
    <div className="stack-v gap-16 cs">
      {shots && <Gallery shots={shots} />}

      <div className="cs-head">
        {lede && <p className="lead">{p.description}</p>}
        <p className="cs-meta">
          {p.internal && <Lock size={12} aria-hidden="true" />}
          {[status, p.context, p.year].filter(Boolean).join(" · ")}
        </p>
      </div>

      {caseStudy ? (
        <div className="stack-v cs-rows">
          <div className="kv">
            <span>Problem</span>
            <span>{caseStudy.problem}</span>
          </div>
          <div className="kv">
            <span>Built</span>
            <span>{caseStudy.built}</span>
          </div>
          <div className="kv">
            <span>Proof</span>
            <span>{caseStudy.proved}</span>
          </div>
        </div>
      ) : (
        p.details && <p className="row-sub">{p.details}</p>
      )}

      {/* CPT Tools has no screenshots yet (employer's), so a drawing of public facts stands in in the picture's place. */}
      {slug === "team-ops-suite" && <FlowDiagram />}

      <div className="cs-foot">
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
    </div>
  );
}
