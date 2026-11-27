import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, FileText, Lock, Mail, Sparkles } from "lucide-react";
import { ReplyForm } from "@/components/web/ReplyForm";
import { CopyEmail, TourAgain } from "@/components/home/Buttons";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { education } from "@/content/data/education";
import { credentials } from "@/content/data/credentials";
import { skills } from "@/content/data/skills";
import { anthropicCerts, method, stats } from "@/content/home/home";
import { getAllPosts, type PostMeta } from "@/lib/blog";
import type { Credential } from "@/types/content";
import { getContributions } from "@/lib/github";
import { DitherPortrait } from "./DitherPortrait";
import { FeatureSky } from "./FeatureSky";
import { Buddy } from "./Buddy";
import { Mesh } from "./Mesh";
import { gallery, highlighted } from "@/content/home/gallery";
import { MoreBullets, MoreRows } from "./Reveal";
import { PixelName } from "./PixelName";

/** A section's header: label on the left, count or "view all" on the right. */
function Head({ title, count, href }: { title: string; count?: string; href?: string }) {
  return (
    <div className="section-head">
      <h2 className="label">{title}</h2>
      {href ? (
        <Link className="count underline" href={href}>
          {count ?? "View all"}
        </Link>
      ) : (
        count && <span className="count">{count}</span>
      )}
    </div>
  );
}

const pad = (n: number) => String(n).padStart(2, "0");

/* ---------------------------------------------------------------- identity */

export function Identity() {
  return (
    <div className="identity">
      <DitherPortrait src="/images/jerwin-photo.webp" alt={site.name} />
      <div className="stack-v gap-24" style={{ minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div className="stack-v" style={{ gap: 2 }}>
            <span className="identity-name">
              <PixelName text={site.shortName} />
            </span>
            <span className="identity-role">Software Engineer</span>
          </div>
          <a
            href={site.resumePdfPath}
            target="_blank"
            rel="noreferrer"
            className="btn btn-light"
            data-tour="resume"
            title="Résumé PDF"
          >
            <FileText size={17} aria-hidden="true" />
            <span className="sr-only">Résumé PDF</span>
          </a>
        </div>
        <div className="stack-v gap-8">
          <p className="lead lead-teaser">{site.summary}</p>
          <Link className="back" href="/about">
            <ArrowDown size={14} aria-hidden="true" />
            More about me
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ----------------------------------------------------------------- metrics */

const live = projects.filter((p) => p.liveUrl);

/**
 * Three numbers. "live apps" is a button: it opens a popover listing the apps
 * themselves, anchored under the number (native popover + CSS anchor positioning).
 */
export function Metrics() {
  return (
    <>
      <div className="metrics" data-tour="facts">
        {stats.map((s) =>
          s.label === "live apps" ? (
            <button type="button" popoverTarget="reach" className="metric stack-v gap-4" key={s.label}>
              <span className="metric-value">{s.value}</span>
              <span className="metric-label">{s.label}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </button>
          ) : (
            <Link className="metric stack-v gap-4" href={s.href} key={s.label}>
              <span className="metric-value">{s.value}</span>
              <span className="metric-label">{s.label}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          ),
        )}
      </div>
      <div id="reach" popover="auto" className="pop reach" aria-labelledby="reach-title">
        <div className="pop-panel">
          <h2 id="reach-title" className="pop-title">
            Live apps
          </h2>
          <div className="stack-v">
            {live.map((p) => (
              <a href={p.liveUrl} target="_blank" rel="noreferrer" className="row" key={p.slug}>
                {gallery[p.slug] ? (
                  // eslint-disable-next-line @next/next/no-img-element -- a 40px thumbnail; next/image adds nothing here
                  <img src={gallery[p.slug][0].src} alt="" className="thumb" style={{ width: 40, height: 40 }} />
                ) : (
                  <span className="thumb" style={{ width: 40, height: 40 }} />
                )}
                <span className="row-body">
                  <span className="row-title">{p.title}</span>
                  <span className="row-sub">{new URL(p.liveUrl!).host}</span>
                </span>
                <span className="row-tag">
                  <ArrowUpRight size={14} aria-hidden="true" />
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ---------------------------------------------------------------- featured */

/** Mesh colours for the Barato banner: warm reds, one deep shadow. */
const RED: [string, string, string, string, string] = ["#c22a2a", "#d92d20", "#ee4433", "#ff7a6e", "#3a1a17"];

/** Two banners: the red one is a live app, the sky one is where the mascot lives. */
export function Featured() {
  const barato = projects.find((p) => p.slug === "barato")!;
  const lovewin = projects.find((p) => p.slug === "lovewin")!;
  return (
    <div className="stack-v gap-16">
      <a className="card feature feature-red" href={barato.liveUrl} target="_blank" rel="noreferrer">
        <Mesh colors={RED} />
        <span className="feature-body">
          <span className="feature-kicker">Live · open source</span>
          <span className="feature-title">{barato.title}</span>
          <span className="feature-meta">{barato.description}</span>
        </span>
        <span className="feature-mark">
          Open it
          <ArrowRight size={16} aria-hidden="true" />
        </span>
      </a>
      <a className="card feature" href={lovewin.liveUrl} target="_blank" rel="noreferrer">
        <FeatureSky />
        <span className="feature-body">
          <span className="feature-kicker">
            <Sparkles size={13} aria-hidden="true" />
            Live now
          </span>
          <span className="feature-title">{lovewin.title}</span>
          <span className="feature-meta">{lovewin.description}</span>
        </span>
        <Buddy />
        <ArrowRight size={16} aria-hidden="true" />
      </a>
    </div>
  );
}

/* ------------------------------------------------------------------ method */

/** How I work (ADR 0007): three steps, each with a link to the work that proves it. */
export function Method() {
  return (
    <section className="stack-v gap-16" id="method">
      <Head title="How I work" />
      <div className="stack-v">
        {method.map((m) => (
          <div className="kv" key={m.title}>
            <span>{m.title}</span>
            <span className="stack-v gap-4">
              {m.text}
              <Link className="back" href={m.href}>
                <ArrowRight size={14} aria-hidden="true" />
                {m.proof}
              </Link>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- experience */

export function Experience() {
  return (
    <section className="stack-v gap-16" id="experience">
      <Head title="Experience" />
      <div className="stack-v">
        {experience.map((job) => {
          const bullets = job.bullets ?? (job.summary ? [job.summary] : []);
          return (
            <div className="stack-v gap-8 job-head" key={job.id}>
              <div className="section-head">
                <span className="row-title">
                  {job.role} <span style={{ color: "var(--muted)" }}>· {job.org}</span>
                </span>
                <span className="count">{job.period}</span>
              </div>
              <div className="stack-v">
                <ul className="bullets">
                  <li>{bullets[0]}</li>
                </ul>
                <MoreBullets rest={bullets.slice(1)} />
              </div>
            </div>
          );
        })}
        {education.map((e) => (
          <div className="stack-v gap-8 job-head" key={e.credential}>
            <div className="section-head">
              <span className="row-title">
                {e.credential} <span style={{ color: "var(--muted)" }}>· {e.school}</span>
              </span>
              <span className="count">{e.period}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------- work */

/** "Also built" entries are phrases written to sit inside a sentence; alone they need a capital and a full stop. */
const asSentence = (p: (typeof projects)[number]) =>
  p.section === "also" ? `${p.description[0].toUpperCase()}${p.description.slice(1)}.` : p.description;

/** `highlight`: the homepage gives one row the sky and the flying photo; list pages don't. */
export function ProjectRow({ p, highlight = false }: { p: (typeof projects)[number]; highlight?: boolean }) {
  const tag = p.internal ? "Internal" : p.liveUrl ? "Live" : p.repoUrl ? "Open source" : p.tags[0];
  const shot = gallery[p.slug]?.[0];
  const hl = highlight && p.slug === highlighted;
  return (
    <Link className={`row${hl ? " row-highlight" : ""}`} href={`/projects/${p.slug}`} key={p.slug}>
      {hl && <FeatureSky />}
      {shot ? (
        // eslint-disable-next-line @next/next/no-img-element -- fixed 72x48 thumbnail of a local file
        <img src={shot.src} alt="" className="thumb" />
      ) : (
        <span className="thumb" aria-hidden="true" />
      )}
      <div className="row-body">
        <span className="row-title">
          {p.title}
          {p.internal && (
            <>
              {" "}
              <Lock size={12} aria-hidden="true" style={{ display: "inline", color: "var(--faint)" }} />
            </>
          )}
        </span>
        <span className="row-sub">{asSentence(p)}</span>
      </div>
      {hl && (
        <span className="row-mascot">
          <Buddy />
        </span>
      )}
      <span className="row-tag">{tag}</span>
    </Link>
  );
}

export function Work() {
  const selected = projects.filter((p) => p.section === "selected");
  const rest = projects.filter((p) => p.section !== "selected");
  return (
    <section id="projects" className="stack-v gap-56" data-tour="projects">
      <div className="stack-v gap-16">
        <Head title="Selected work" count={pad(selected.length)} href="/projects" />
        <MoreRows show={3}>{selected.map((p) => <ProjectRow p={p} key={p.slug} highlight />)}</MoreRows>
      </div>
      <div className="stack-v gap-16">
        <Head title="More work" count={pad(rest.length)} href="/projects" />
        <MoreRows show={3}>{rest.map((p) => <ProjectRow p={p} key={p.slug} highlight />)}</MoreRows>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ stack */

export function Stack() {
  return (
    <section id="stack" className="stack-v gap-16">
      <Head title="Stack" href="/experience" />
      <div className="stack-v">
        {skills.map((group) => (
          <div className="kv" key={group.category}>
            <span>{group.category}</span>
            <span>{group.items.map((i) => i.name).join(", ")}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------------------------------- certifications */

/** One credential: what, who and when, with "verify ↗" and "pdf ↗" when they exist. */
export function CredentialRow({ c }: { c: Credential }) {
  return (
    <div className="row">
      <div className="row-body">
        <span className="row-title">{c.title}</span>
        <span className="row-sub">
          {c.issuer} · {c.date}
        </span>
      </div>
      {(c.verifyUrl || c.pdfPath) && (
        <span className="row-links">
          {c.verifyUrl && (
            <a className="row-tag underline" href={c.verifyUrl} target="_blank" rel="noreferrer">
              verify ↗
            </a>
          )}
          {c.pdfPath && (
            <a className="row-tag underline" href={c.pdfPath} target="_blank" rel="noreferrer">
              pdf ↗
            </a>
          )}
        </span>
      )}
    </div>
  );
}

export function Certifications() {
  const all = [...credentials.filter((c) => c.kind === "certification"), ...anthropicCerts];
  return (
    <section className="stack-v gap-16" id="certifications">
      <Head title="Certifications" count={pad(all.length)} href="/certifications" />
      <MoreRows show={3}>
        {all.map((c) => (
          <CredentialRow c={c} key={c.title} />
        ))}
      </MoreRows>
    </section>
  );
}

/* ---------------------------------------------------------------- writing */

/** "Oct 12, 2026", the reference's date style. */
const postDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** A post: thumbnail tile, date, title, excerpt, reading time. Shared by the homepage and /blog. */
export function PostRow({ p }: { p: PostMeta }) {
  return (
    <Link className="row post-row" href={`/blog/${p.slug}`}>
      <span className="thumb" aria-hidden="true" />
      <div className="post-body">
        <span className="post-meta">{postDate(p.date)}</span>
        <span className="post-title">{p.title}</span>
        <span className="post-sub">{p.excerpt}</span>
        <span className="post-meta">Read · {p.minutes} min</span>
      </div>
    </Link>
  );
}

export function Writing() {
  const posts = getAllPosts();
  if (posts.length === 0) return null;
  return (
    <section className="stack-v gap-16" id="blog">
      <Head title="Writing" count={pad(posts.length)} href="/blog" />
      <div className="stack-v">
        {posts.map((p) => (
          <PostRow p={p} key={p.slug} />
        ))}
      </div>
    </section>
  );
}

/* ----------------------------------------------------------------- github */

/** 0-4 from a day's commit count, matching GitHub's own buckets closely enough. */
const level = (n: number) => (n === 0 ? "" : n < 3 ? " l1" : n < 7 ? " l2" : n < 14 ? " l3" : " l4");

export async function GitHubGraph() {
  const data = await getContributions();
  if (!data) return null;
  return (
    <section className="stack-v gap-16" id="github">
      <div className="section-head">
        <h2 className="label">GitHub</h2>
        <a
          href={site.social.github}
          target="_blank"
          rel="noreferrer"
          className="count underline"
          style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
        >
          {data.total.toLocaleString()} contributions in the last year
          <ArrowUpRight size={12} aria-hidden="true" />
        </a>
      </div>
      <div className="graph" role="img" aria-label="GitHub contribution graph">
        {data.weeks.map((week, i) => (
          <div className="graph-week" key={i}>
            {week.map((d) => (
              <div className={`graph-day${level(d.count)}`} title={`${d.count} on ${d.date}`} key={d.date} />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}

/* -------------------------------------------------------------- say hello */

/** The way to reach Jerwin from the page itself; the sidebar's Contact opens the same thing as a popover. */
export function SayHello() {
  return (
    <section className="stack-v gap-16 hello" id="hello" aria-labelledby="hello-h">
      <h2 className="label" id="hello-h">
        Say hello
      </h2>
      <p className="lead">
        {"Building something, hiring, or just want to talk shop? I usually reply within a day (UTC+8). References available on request."}
      </p>
      <div className="chips" style={{ alignItems: "center" }}>
        <span className="post-meta" style={{ fontSize: "calc(13px * var(--text-scale))", color: "var(--ink-2)" }}>
          {site.email}
        </span>
        <CopyEmail email={site.email} />
        <a className="btn btn-dark btn-sm" href={`mailto:${site.email}`}>
          <Mail size={14} aria-hidden="true" />
          Open mail app
        </a>
      </div>
      <ReplyForm />
    </section>
  );
}

/* ----------------------------------------------------------------- footer */

export function Footer() {
  return (
    <footer className="footer">
      <span>© {new Date().getFullYear()} {site.name}</span>
      <nav aria-label="Elsewhere">
        <a href={`mailto:${site.email}`}>Email</a>
        <a href={site.social.github} target="_blank" rel="noreferrer">
          GitHub
        </a>
        <Link href="/resume">Résumé</Link>
        <a href={site.resumePdfPath} target="_blank" rel="noreferrer">
          PDF
        </a>
        <TourAgain />
      </nav>
    </footer>
  );
}
