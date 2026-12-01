import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, FileText, Lock } from "lucide-react";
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
  hero,
  issuerLogo,
  jobFacts,
  offerings,
  stackRows,
} from "@/content/home/home";
import { carouselShots, covers, gallery, highlighted, workProjects } from "@/content/home/gallery";
import { featuredPost, getAllPosts, type PostMeta } from "@/lib/blog";
import type { Credential } from "@/types/content";
import { getContributions } from "@/lib/github";
import { DitherPortrait } from "./DitherPortrait";
import { FeatureSky } from "./FeatureSky";
import type { DealTile } from "./Deal";
import { Buddy } from "./Buddy";
import { PixelName } from "./PixelName";
import { SocialLinks } from "./SocialLinks";
import { ServicesRail } from "./ServicesRail";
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
            // The full text is in the HTML from the start; CSS only reveals it (still under reduced motion).
            // The invisible ghost reserves the full width, so the words around it never shift while it types.
            return (
              <span key={i} className="typed-slot">
                <span className="typed-ghost" aria-hidden="true">
                  {t.text}
                </span>
                <span className="typed" style={{ "--chars": t.text.length } as React.CSSProperties}>
                  {t.text}
                </span>
              </span>
            );
          case "logo":
            return <Logo key={i} name={t.name} className="pill" />;
          case "word":
            return (
              <span key={i} className="pill word">
                {t.text}
              </span>
            );
          case "stack":
            return (
              <span key={i} className="pill stackpill" tabIndex={0}>
                <span className="ai-stack" aria-hidden="true">
                  {t.names.map((n) => (
                    <span key={n} className="ai-dot" data-name={n}>
                      <LogoMark spec={requireLogo(n)} label={n} />
                    </span>
                  ))}
                </span>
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

/** Services (round 3 replaced "Right now"; round 4, ADR 0016): pixel cards in one swipeable row. */
export function Services() {
  return (
    <section id="services" aria-labelledby="services-h">
      <ServicesRail items={offerings} />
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
      note: p.internal ? "Employer-internal · no code" : p.building ? "Not launched yet" : undefined,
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
 * Its tools rest as a small grey stack and deal out in colour on hover, like the Stack section.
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

/** `highlight`: /projects gives one row the sky and the flying photo. */
export function ProjectRow({ p, highlight = false }: { p: (typeof projects)[number]; highlight?: boolean }) {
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
      <span className="row-tag">{projectStatus(p)}</span>
    </Link>
  );
}

/** What kind of work a card is, in the cover's corner. */
const kindOf = (p: (typeof projects)[number]) =>
  p.section === "research" ? (p.context ? "Thesis" : "School") : p.section === "also" ? "School" : projectStatus(p);

/** One Work card: a dither cover that veils on hover, and a title whose link covers the card. */
function WorkCard({ p, big = false }: { p: (typeof projects)[number]; big?: boolean }) {
  return (
    <div className={`work-card${big ? " work-wide" : ""}`}>
      <span className="work-cover">
        {/* eslint-disable-next-line @next/next/no-img-element -- pixel art: must not be resampled or re-compressed */}
        <img src={covers[p.slug].src} alt={covers[p.slug].alt} loading="lazy" />
        <span className="work-veil" aria-hidden="true" />
        <span className="work-kind">{big ? `${kindOf(p)} · Featured` : kindOf(p)}</span>
        <span className="work-acts" aria-hidden="true">
          <span className="work-act">Details →</span>
        </span>
      </span>
      <span className="work-text">
        <Link className="work-title" href={`/projects/${p.slug}`}>
          {p.title}
        </Link>
        <span className="work-sub">{asSentence(p)}</span>
        <span className="work-tags">
          {p.tags.slice(0, big ? 3 : 1).map((t) => (
            <span className="work-tag" key={t}>
              {t}
            </span>
          ))}
          {big && p.repoUrl && (
            <a className="work-code underline" href={p.repoUrl} target="_blank" rel="noreferrer">
              Code ↗
            </a>
          )}
        </span>
      </span>
    </div>
  );
}

/** Work (round 3, V2Work1): the projects outside the carousel, the CPT dashboard wide. Hover veils the cover. */
export function Work() {
  const [wide, ...rest] = workProjects;
  return (
    <section className="stack-v gap-16" id="work">
      <Head title="More work" href="/projects" count={`${pad(workProjects.length)} · All projects`} />
      <WorkCard p={wide} big />
      <div className="work-grid">
        {rest.map((p) => (
          <WorkCard p={p} key={p.slug} />
        ))}
      </div>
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
        count={`${pad(anthropicCerts.length + others.length)} · All certifications`}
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
                {logo ? <img src={logo} alt="" /> : c.issuer[0]}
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

/* ------------------------------------------------------------------- blog */

/** "Oct 12, 2026", the reference's date style. */
const postDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

/** A post: thumbnail tile, date, title, excerpt, reading time. Used by /blog. */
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

/**
 * Blog (round 3, V2Blog1): one featured post, cover left and story right. Draft stubs never
 * headline the homepage, so the section stays away until a real post exists.
 */
export function Blog() {
  const p = featuredPost(getAllPosts());
  if (!p) return null;
  return (
    <section className="stack-v gap-16" id="blog">
      <Head title="Blog" href="/blog" count="All posts" />
      <Link className="blog-feature" href={`/blog/${p.slug}`}>
        <span className="blog-cover">
          {/* eslint-disable-next-line @next/next/no-img-element -- pixel art cover */}
          <img src="/images/covers/team-ops-suite.png" alt="" />
          {p.tags[0] && <span className="work-kind">{p.tags[0]}</span>}
        </span>
        <span className="blog-text">
          <span className="post-meta">
            {postDate(p.date)} · {p.minutes} min read
          </span>
          <span className="blog-title">{p.title}</span>
          <span className="post-sub">{p.excerpt}</span>
          <span className="blog-go">
            Read the story
            <span aria-hidden="true">
              <ArrowRight size={14} />
            </span>
          </span>
        </span>
      </Link>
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
