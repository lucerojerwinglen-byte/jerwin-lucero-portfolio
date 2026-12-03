// The full-list pages (ADR 0006, re-skinned by ADR 0008): /projects, /experience,
// /certifications. Same shell as the homepage, so a visitor never leaves the
// site to read more. Links to the résumé PDF must say so (links.test.ts).
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { Footer, ProjectCard, dealTiles } from "./Sections";
import { DealList, DealRow } from "./Deal";
import { BulletList } from "./BulletList";

export function PageShell({
  title,
  lede,
  meta,
  back = { href: "/", label: "Home" },
  children,
}: {
  title: React.ReactNode;
  lede?: string;
  /** A small muted line under the title, e.g. a post's date and tags. */
  meta?: string;
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="stack-v gap-16">
        {/* "Home" hides on desktop (the sidebar is there); phones keep it, their inner pages have no sidebar. */}
        <Link className={back.href === "/" ? "back back-home" : "back"} href={back.href}>
          <ArrowLeft size={14} aria-hidden="true" />
          {back.label}
        </Link>
        <h1 className="page-title">{title}</h1>
        {meta && <p className="page-meta">{meta}</p>}
        {lede && <p className="lead">{lede}</p>}
      </div>
      {children}
      <Footer />
    </>
  );
}

/* --------------------------------------------------------------- projects */

export function ProjectsList() {
  return (
    <div className="pj-grid">
      {projects.map((p, i) => (
        // The id keeps old #slug links (stats, how I work) landing on the right card.
        <div id={p.slug} key={p.slug} className="pj-cell">
          <ProjectCard p={p} index={i} />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------- experience */

export function ExperienceList() {
  return (
    <>
      <section className="stack-v gap-16" aria-labelledby="jobs">
        <h2 className="label" id="jobs">
          Work
        </h2>
        <DealList>
          {experience.map((e) => (
            <DealRow className="stack-v gap-8 job-head" tiles={dealTiles(e.stack)} key={e.id}>
              <div className="section-head" id={e.id}>
                <span className="row-title">
                  {e.role} <span style={{ color: "var(--muted)" }}>· {e.org}</span>
                </span>
                <span className="count" data-deal-origin="">
                  {e.period}
                </span>
              </div>
              <div className="stack-v gap-8 deal-text">
                {e.location && <span className="row-sub">{e.location}</span>}
                {e.bullets ? (
                  <BulletList items={e.bullets} />
                ) : (
                  <p className="row-sub">{e.summary}</p>
                )}
              </div>
            </DealRow>
          ))}
        </DealList>
      </section>
    </>
  );
}

