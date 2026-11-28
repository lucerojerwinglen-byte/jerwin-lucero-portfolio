// The full-list pages (ADR 0006, re-skinned by ADR 0008): /projects, /experience,
// /certifications, /blog. Same shell as the homepage, so a visitor never leaves the
// site to read more. Links to the résumé PDF must say so (links.test.ts).
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { education } from "@/content/data/education";
import { credentials } from "@/content/data/credentials";
import { skills } from "@/content/data/skills";
import { anthropicCerts, toolsIUse } from "@/content/home/home";
import type { ProjectSection } from "@/types/content";
import { CredentialRow, Footer, ProjectRow, dealTiles } from "./Sections";
import { DealList, DealRow } from "./Deal";
import { Logo } from "@/components/home/Logo";

export function PageShell({
  title,
  lede,
  meta,
  back = { href: "/", label: "Home" },
  children,
}: {
  title: string;
  lede?: string;
  /** A small muted line under the title, e.g. a post's date and tags. */
  meta?: string;
  back?: { href: string; label: string };
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="stack-v gap-16">
        <Link className="back" href={back.href}>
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

const GROUPS: { section: ProjectSection; title: string }[] = [
  { section: "selected", title: "Selected" },
  { section: "more", title: "More work" },
  { section: "research", title: "Research" },
  { section: "also", title: "Also built" },
];

export function ProjectsList() {
  return (
    <>
      {GROUPS.map((g) => {
        const list = projects.filter((p) => p.section === g.section);
        if (!list.length) return null;
        return (
          <section className="stack-v gap-16" key={g.section} aria-labelledby={`g-${g.section}`}>
            <div className="section-head">
              <h2 className="label" id={`g-${g.section}`}>
                {g.title}
              </h2>
              <span className="count">{String(list.length).padStart(2, "0")}</span>
            </div>
            <div className="stack-v">
              {list.map((p) => (
                // The id keeps old #slug links (stats, how I work) landing on the right row.
                <div id={p.slug} key={p.slug}>
                  <ProjectRow p={p} />
                </div>
              ))}
            </div>
          </section>
        );
      })}
    </>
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
                  <ul className="bullets">
                    {e.bullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="row-sub">{e.summary}</p>
                )}
              </div>
            </DealRow>
          ))}
        </DealList>
      </section>

      <section className="stack-v gap-16" id="stack" aria-labelledby="stack-h">
        <h2 className="label" id="stack-h">
          Stack
        </h2>
        <div className="stack-v">
          {skills.map((g) => (
            <div className="kv" key={g.category}>
              <span>{g.category}</span>
              <div className="chips">
                {g.items.map((s) => (
                  <Logo key={s.name} name={s.name} className="chip chip-light" />
                ))}
              </div>
            </div>
          ))}
          <div className="kv">
            <span>Tools I use</span>
            <div className="chips">
              {toolsIUse.map((t) => (
                <Logo key={t} name={t} className="chip chip-light" />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="stack-v gap-16" aria-labelledby="edu">
        <h2 className="label" id="edu">
          Education
        </h2>
        <div className="stack-v">
          {education.map((e) => (
            <div className="row" key={e.credential}>
              <div className="row-body">
                <span className="row-title">{e.credential}</span>
                <span className="row-sub">{e.school}</span>
              </div>
              <span className="row-tag">{e.period}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

/* --------------------------------------------------------- certifications */

function CredentialRows({ list }: { list: typeof credentials }) {
  return (
    <div className="stack-v">
      {list.map((c) => (
        <CredentialRow c={c} key={c.title} />
      ))}
    </div>
  );
}

export function CertificationsList() {
  return (
    <>
      <section className="stack-v gap-16" aria-labelledby="ai-learning">
        <div className="section-head">
          <h2 className="label" id="ai-learning">
            AI learning
          </h2>
          <span className="count">{String(anthropicCerts.length).padStart(2, "0")}</span>
        </div>
        <CredentialRows list={anthropicCerts} />
      </section>
      <section className="stack-v gap-16" aria-labelledby="certs-seminars">
        <div className="section-head">
          <h2 className="label" id="certs-seminars">
            Certifications &amp; seminars
          </h2>
          <span className="count">{String(credentials.length).padStart(2, "0")}</span>
        </div>
        <CredentialRows list={credentials} />
      </section>
    </>
  );
}
