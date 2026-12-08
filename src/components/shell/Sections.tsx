import Link from "next/link";
import { ArrowDown, ArrowUpRight, Award, BookOpen, Code2, FileText, Hammer, Lightbulb, Lock, Search, Sparkles, type LucideIcon } from "lucide-react";
import { Logo, LogoMark } from "@/components/home/Logo";
import { brandOnly, displayName, requireLogo } from "@/lib/logos";
import { parseHero } from "@/lib/home/hero";
import { projectStatus, publicLiveUrl } from "@/lib/home/status";
import { tenure } from "@/lib/home/tenure";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { experience } from "@/content/data/experience";
import { education } from "@/content/data/education";
import { credentials } from "@/content/data/credentials";
import {
  anthropicCerts,
  carousel,
  certTotal,
  hero,
  issuerLogo,
  jobFacts,
  offerings,
  stackRows,
} from "@/content/home/home";
import { carouselShots, covers, thumbOf, workProjects } from "@/content/home/gallery";
import { getContributions } from "@/lib/github";
import { DitherPortrait } from "./DitherPortrait";
import type { DealTile } from "./Deal";
import { PixelName } from "./PixelName";
import { SocialLinks } from "./SocialLinks";
import { ServicesRolodex } from "./ServicesRolodex";
import { WorkPoster, type PosterItem } from "./WorkPoster";
import { Carousel, type CarouselCard } from "./ProjectCarousel";
import { HelloForm } from "./HelloForm";

/** A section's header: label on the left, count or "view all" on the right. */
function Head({ title, count, href, id }: { title: string; count?: string; href?: string; id?: string }) {
  return (
    <div className="section-head">
      <h2 className="label" id={id}>
        {title}
      </h2>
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

/** A logo name → its decorative mark (server-rendered, so the 8 MB logo set never ships). */
const mark = (name: string) => <LogoMark spec={requireLogo(name)} label={displayName(name)} />;

/* ---------------------------------------------------------------- identity */

/** A small icon in front of each highlighted word, like the reference bio. */
const WORD_ICON: Record<string, LucideIcon> = {
  ideas: Lightbulb,
  building: Hammer,
  curious: Search,
  learning: BookOpen,
  believing: Sparkles,
};

/** The tilted AI logo tiles; they spring apart into a little fan when pointed at (ADR 0012). */
export function AiStack({ names }: { names: string[] }) {
  return (
    <span className="ai-stack" aria-hidden="true">
      {names.map((n) => (
        <span key={n} className="ai-dot">
          <LogoMark spec={requireLogo(n)} label={n} />
        </span>
      ))}
    </span>
  );
}

/**
 * Hero markup (src/lib/home/hero.ts) → a typed title, logo pills, highlighted words and the
 * stacked AI logos, which spring apart when pointed at (round 2, ADR 0012).
 */
function HeroText({ text }: { text: string }) {
  return (
    <>
      {parseHero(text).map((t, i) => {
        switch (t.kind) {
          case "text":
            return t.text;
          case "typed":
            // Like the reference bio: the role is a light pill with a </> icon. No typing.
            return (
              <span key={i} className="pill word">
                <Code2 className="pill-ic" size={15} aria-hidden="true" />
                {t.text}
              </span>
            );
          case "logo":
            return <Logo key={i} name={t.name} className="pill" />;
          case "word":
            return (
              <span key={i} className="pill word">
                {(() => {
                  const Ic = WORD_ICON[t.text.toLowerCase()];
                  return Ic ? <Ic className="pill-ic" size={15} aria-hidden="true" /> : null;
                })()}
                {t.text}
              </span>
            );
          case "stack":
            return (
              <span key={i} className="pill stackpill" tabIndex={0}>
                <AiStack names={t.names} />
                {t.label}
                <span className="sr-only"> ({t.names.join(", ")})</span>
              </span>
            );
        }
      })}
    </>
  );
}

/**
 * The hero (round 3, ADR 0015, V3Hero2; round 4, ADR 0016): the portrait develops from pixels
 * into the photo and lines up with the name; the black social buttons sit under the photo; the
 * résumé is one round icon beside the name.
 */
export function Identity() {
  return (
    <div className="identity">
      <div className="identity-side">
        <DitherPortrait src="/images/jerwin-photo.webp" alt={site.name} develop />
        <SocialLinks />
      </div>
      <div className="stack-v gap-16" style={{ minWidth: 0 }}>
        <div className="identity-head">
          <h1 className="identity-name">
            <PixelName text={site.shortName} />
          </h1>
          <a className="cv-btn" href={site.resumePdfPath} target="_blank" rel="noreferrer" title="Résumé PDF">
            <FileText size={17} aria-hidden="true" />
            <span className="sr-only">Résumé PDF</span>
          </a>
        </div>
        <div className="stack-v gap-8">
          {hero.paragraphs.map((p) => (
            <p className="lead hero-line" key={p}>
              <HeroText text={p} />
            </p>
          ))}
        </div>
        <span>
          <Link className="about-pill" href="/about">
            <ArrowDown size={13} aria-hidden="true" />
            More about me
          </Link>
        </span>
      </div>
    </div>
  );
}

/* --------------------------------------------------------------- services */

/** Services: a rolodex of the seven services (ADR 0031). */
export function Services() {
  return (
    <section id="services" aria-labelledby="services-h">
      <ServicesRolodex items={offerings} />
    </section>
  );
}

/* --------------------------------------------------------------- carousel */

/** The headline projects (round 3, replaced the "Live now" banner; no mascots since round 4). */
export function ProjectCarousel() {
  const cards: CarouselCard[] = carousel.map((slug) => {
    const p = projects.find((x) => x.slug === slug)!;
    const live = publicLiveUrl(p);
    return {
      slug,
      title: p.title,
      text: p.description,
      status: projectStatus(p),
      shot: carouselShots[slug],
      live,
      repo: p.building ? p.repoUrl : undefined,
      note: p.internal ? "Employer-internal · no code" : p.building ? "Not launched yet" : p.comingSoon,
    };
  });
  return (
    <section className="stack-v gap-16" id="projects" aria-labelledby="projects-h">
      <Head title="Projects" id="projects-h" href="/projects" count={`All ${projects.length} projects`} />
      <Carousel cards={cards} />
    </section>
  );
}

/* -------------------------------------------------------------- experience */

/** Logo names → the cards a <DealRow> deals (rendered here, so the logo data stays on the server). */
export const dealTiles = (names: string[] = []): DealTile[] =>
  names.map((n) => ({ label: displayName(n), mark: <LogoMark spec={requireLogo(n)} label={n} /> }));

/**
 * Experience (round 4, ADR 0016, pick A "Timeline"): each job is a stop with its employer's own
 * logo (or a drawn icon, never a letter), its dates and one key point; the rest is on /experience.
 * Its tools rest as a small grey stack and deal out in colour on hover.
 */
export function Experience() {
  return (
    <section className="stack-v gap-16" id="experience">
      <Head title="Experience" href="/experience" count="Full history" />
      <ol className="timeline">
        {experience.map((job) => {
          const facts = jobFacts[job.id];
          const bullets = job.bullets ?? (job.summary ? [job.summary] : []);
          const length = job.start ? tenure(job.start) : facts?.label;
          const tools = brandOnly(job.stack ?? []);
          return (
            <li className="tl-job" key={job.id} tabIndex={0}>
              <span className={`tl-stop${facts?.icon ? " tl-icon" : ""}`} aria-hidden="true">
                {facts?.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element -- small local logo
                  <img src={facts.logo} alt="" />
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 7l-5 5 5 5M15 7l5 5-5 5M13.5 4l-3 16" />
                  </svg>
                )}
              </span>
              <span className="row-title">
                {job.role} <span className="tl-org">· {job.org}</span>
              </span>
              <span className="tl-dates">
                {job.period.replace("present", "now")}
                {length && ` · ${length}`}
              </span>
              <ul className="bullets">
                {bullets.slice(0, 1).map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
              {tools.length > 0 && (
                <span className="tl-fan" aria-label={`Tools: ${tools.map(displayName).join(", ")}`}>
                  {tools.map((n, i) => (
                    <span className="tl-tool" key={n} style={{ "--i": i } as React.CSSProperties} aria-hidden="true">
                      {mark(n)}
                      <b>{displayName(n).replace(/ Workers$/, "")}</b>
                    </span>
                  ))}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <div className="stack-v">
        {education.map((e) => (
          <div className="section-head edu" key={e.credential}>
            <span className="row-title">
              {e.credential} <span style={{ color: "var(--muted)" }}>· {e.school}</span>
            </span>
            <span className="count">{e.period}</span>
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

/** A project's category and, where it adds something, its state: "App · Live", "Open source", "Research · Thesis". */
export function projectCategory(p: (typeof projects)[number]): { category: string; state?: string } {
  if (p.internal) return { category: "Internal" };
  if (p.section === "selected") return { category: "App", state: projectStatus(p) };
  if (p.section === "more") return { category: "Open source" };
  if (p.section === "research") return { category: "Research", state: p.context ? "Thesis" : undefined };
  return { category: "School" };
}

/** /projects (ADR 0031): a dense two-column grid; each card says its category under the title. */
export function ProjectCard({ p, index = 0 }: { p: (typeof projects)[number]; index?: number }) {
  const art = thumbOf(p.slug);
  const { category, state } = projectCategory(p);
  return (
    <Link className="pj" href={`/projects/${p.slug}`} style={{ "--d": index } as React.CSSProperties}>
      <span className={`thumb thumb-art${art.icon ? " thumb-icon" : ""}`} style={art.bg ? { background: art.bg } : undefined} aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element -- pixel art and app icons: must not be resampled or re-compressed */}
        <img src={art.src} alt="" loading="lazy" />
      </span>
      <span className="pj-body">
        <span className="pj-title">
          {p.title}
          {p.internal && (
            <>
              {" "}
              <Lock size={12} aria-hidden="true" style={{ display: "inline", color: "var(--faint)" }} />
            </>
          )}
        </span>
        <span className="pj-cat">
          <i aria-hidden="true" />
          {category}
          {state && ` · ${state}`}
        </span>
        <span className="pj-sub">{asSentence(p)}</span>
      </span>
    </Link>
  );
}

/** What kind of work a card is, in the cover's corner. */
const kindOf = (p: (typeof projects)[number]) =>
  p.section === "research" ? (p.context ? "Thesis" : "School") : p.section === "also" ? "School" : projectStatus(p);

/** More work (ADR 0031): a short list and one project at a time on a dark poster. */
export function Work() {
  const items: PosterItem[] = workProjects.map((p) => ({
    slug: p.slug,
    title: p.title,
    kind: kindOf(p),
    sentence: asSentence(p),
    tags: p.tags,
    cover: covers[p.slug].src,
    alt: covers[p.slug].alt,
  }));
  return (
    <section className="stack-v gap-16" id="work">
      <Head title="More work" href="/projects" count={`${pad(workProjects.length)} · All projects`} />
      <WorkPoster items={items} />
    </section>
  );
}

/* ------------------------------------------------------------------ stack */

/** Stack (round 3, V2Stack1): a grey strip of real logos rests on each row and deals out, centred on it, when pointed at. */
export function Stack() {
  return (
    <section id="stack" className="stack-v gap-16">
      <Head title="Stack" href="/stack" />
      <div className="stack-v">
        {stackRows.map((r) => (
          <div className="stack-row" tabIndex={0} key={r.category}>
            <span className="stack-lab">
              {r.category} <b>{r.items.length}</b>
            </span>
            <span className="stack-text">{r.items.map(displayName).join(", ")}</span>
            <span className="fan" aria-hidden="true" style={{ "--n": r.logos.length } as React.CSSProperties}>
              {r.logos.map((n, i) => (
                <span key={n} style={{ "--i": i } as React.CSSProperties}>
                  {mark(n)}
                </span>
              ))}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

/* --------------------------------------------------------- certifications */

/** Short names for the Anthropic pills: the full titles are on the certificates themselves. */
const shortCert = (t: string) => t.replace(/^Introduction to /, "").replace(/^./, (c) => c.toUpperCase());

/** Certifications (round 3, V2Cert1): grouped by issuer; the Anthropic certificates fan out on hover. */
export function Certifications() {
  const others = [
    credentials.find((c) => c.issuer === "CSC")!,
    credentials.find((c) => c.issuer === "BU College of Science")!,
  ];
  const fanned = [...anthropicCerts].reverse(); // oldest at the back, newest on top
  return (
    <section className="stack-v gap-16" id="certifications">
      <Head
        title="Certifications"
        href="/certifications"
        count={`${pad(certTotal)} · All certifications`}
      />
      <div className="cert-group" tabIndex={0}>
        <div className="section-head">
          <span className="cert-issuer">
            <span className="cert-logo">{mark("Anthropic")}</span>
            <span className="stack-v">
              <span className="row-title">Anthropic</span>
              <span className="cert-meta">
                {anthropicCerts.length} courses · {anthropicCerts[0].date} · verifiable
              </span>
            </span>
          </span>
        </div>
        <div className="cert-deck" aria-hidden="true">
          {fanned.map((c, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- fixed-size thumbnails of local files
            <img key={c.title} src={c.thumb} alt="" loading="lazy" style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
        <div className="chips">
          {anthropicCerts.map((c) => (
            <a className="cert-pill" key={c.title} href={c.verifyUrl} target="_blank" rel="noreferrer">
              {shortCert(c.title)} ↗<span className="sr-only"> (verify the certificate)</span>
            </a>
          ))}
        </div>
      </div>
      <div className="cert-pair">
        {others.map((c) => {
          const logo = issuerLogo(c.issuer);
          return (
            <div className="cert-one" key={c.title}>
              <span className="cert-one-logo">
                {/* eslint-disable-next-line @next/next/no-img-element -- small local issuer logo */}
                {logo ? <img src={logo} alt="" /> : <Award size={20} aria-hidden="true" />}
              </span>
              <span className="stack-v">
                <span className="row-title">{c.title}</span>
                <span className="cert-meta">
                  {c.issuer} · {c.date}
                </span>
              </span>
            </div>
          );
        })}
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

/* --------------------------------------------------------- let's build it */

/**
 * Let's build it (round 3, V3Hello1): a form whose fields follow why you're writing, and the same
 * social deck as the hero. A soft hiring signal only: Jerwin is employed.
 */
export function LetsBuild() {
  return (
    <section className="stack-v gap-16 hello" id="hello" aria-labelledby="hello-h">
      <div className="stack-v gap-8">
        <h2 className="hello-title" id="hello-h">
          Got a system that should exist?
        </h2>
        <p className="lead">Hiring, building, or still figuring it out, tell me about it. I reply within a day.</p>
      </div>
      <HelloForm />
      <div className="hello-foot">
        <span className="stack-v gap-4">
          <span className="row-title">Or find me here</span>
          <a className="count underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>
        </span>
        <SocialLinks labeled />
      </div>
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
        <a href={site.resumePdfPath} target="_blank" rel="noreferrer">
          PDF
        </a>
      </nav>
    </footer>
  );
}
