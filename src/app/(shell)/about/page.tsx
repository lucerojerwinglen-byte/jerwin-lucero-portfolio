import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/data/site";
import { education } from "@/content/data/education";
import { hero } from "@/content/home/home";
import { parseHero } from "@/lib/home/hero";
import { PageShell } from "@/components/shell/Pages";
import { PhotoStack } from "@/components/shell/PhotoStack";

export const metadata: Metadata = { title: "About", description: site.tagline };

/** The hero's markup, as the plain sentence it reads as. */
const plain = (source: string) =>
  parseHero(source)
    .map((t) => (t.kind === "logo" ? t.name : t.kind === "stack" ? t.label : t.text))
    .join("");

const PHOTOS = [
  { src: "/images/jerwin-hero.png", alt: "Jerwin at his graduation" },
  { src: "/images/jerwin-nocap.webp", alt: "A drawing of Jerwin" },
  { src: "/images/jerwin-cap.webp", alt: "The same drawing, with his cap" },
];

// ADR 0024 (2026-12-02): the old three-part block became his method, Ask. Prove. Ship.
const METHOD = [
  { art: "ask", title: "Ask", text: "Start with the people who use it. What are they doing today, and what gets in the way?" },
  { art: "prove", title: "Prove", text: "Write the check first. Tests and real-browser runs show it works before anyone is asked to trust it." },
  { art: "ship", title: "Ship", text: "Roll it out, write the guide, stay as the go-to person. Then see what changed." },
];

// Every line is in the content layer (projects, experience, education); about-page.test.ts keeps
// the years honest.
const PATH = [
  { year: "2021", title: "Started BS Computer Science", text: "Bicol University. Wrote Revelio in C, hiding text inside images." },
  { year: "2024", title: "Thesis on explainable AI", text: "BiasX, plus on-the-job training at the Bicol University NLP lab." },
  { year: "2025", title: "Graduated Cum Laude, joined Sagility", text: "Workday Transactions Analyst, Aug 2025." },
  { year: "2026", title: "Shipped to real users", text: "CPT Tools in daily use, Tambi launched in Nov, Lovewin and Tambi listed on App Builders PH." },
];

export default function AboutPage() {
  return (
    <PageShell title="About me">
      <PhotoStack photos={PHOTOS} />
      <section className="stack-v gap-16">
        <div className="stack-v" style={{ gap: 2 }}>
          <span className="identity-name">{site.shortName}</span>
          <span className="identity-role">{site.role}</span>
        </div>
        {hero.paragraphs.map((p) => (
          <p className="lead" key={p}>
            {plain(p)}
          </p>
        ))}
      </section>

      <section className="stack-v gap-16" aria-labelledby="method">
        <h2 className="label" id="method">
          Ask. Prove. Ship.
        </h2>
        <div className="about-method">
          {METHOD.map((m) => (
            <div className="about-card" key={m.title}>
              {/* eslint-disable-next-line @next/next/no-img-element -- dithered pixel art: must not be resampled */}
              <img className="about-art art" src={`/images/art/${m.art}.png`} alt="" width={56} height={56} />
              <b>{m.title}</b>
              <span>{m.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="stack-v gap-16" aria-labelledby="path">
        <h2 className="label" id="path">
          Path
        </h2>
        <ol className="about-path">
          {PATH.map((s) => (
            <li key={s.year}>
              <time>{s.year}</time>
              <span className="about-dot" aria-hidden="true" />
              <div>
                <b>{s.title}</b>
                <span>{s.text}</span>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="stack-v gap-16" aria-labelledby="facts">
        <h2 className="label" id="facts">
          Facts
        </h2>
        <div className="stack-v">
          <div className="kv">
            <span>Day job</span>
            <span>{site.title}</span>
          </div>
          <div className="kv">
            <span>Based in</span>
            <span>{site.location}</span>
          </div>
          {education.slice(0, 1).map((e) => (
            <div className="kv" key={e.credential}>
              <span>Education</span>
              <span>
                {e.credential} · {e.school}
              </span>
            </div>
          ))}
          <div className="kv">
            <span>Elsewhere</span>
            <span>
              <Link className="underline" href="/links">
                Every link in one place
              </Link>
            </span>
          </div>
        </div>
      </section>
    </PageShell>
  );
}
