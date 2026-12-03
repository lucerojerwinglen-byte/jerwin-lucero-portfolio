import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/content/data/site";
import { education } from "@/content/data/education";
import { PageShell } from "@/components/shell/Pages";
import Image from "next/image";
import { Code2, Globe, Smartphone } from "lucide-react";
import { PhotoStack } from "@/components/shell/PhotoStack";
import { AiStack } from "@/components/shell/Sections";

export const metadata: Metadata = { title: "About", description: site.tagline };

const PHOTOS = [
  { src: "/images/jerwin-hero.png", alt: "Jerwin at his graduation" },
  { src: "/images/about/spidey.webp", alt: "Jerwin in a Spider-Man mask and a barong" },
  { src: "/images/about/couple.webp", alt: "Jerwin with his girlfriend on a balcony above the pine trees" },
  { src: "/images/about/baguio.webp", alt: "Jerwin looking over the hillside houses of Baguio" },
  { src: "/images/about/houses.webp", alt: "Jerwin in front of the painted houses on the hill" },
  { src: "/images/about/forest.webp", alt: "Jerwin standing among the pine trees" },
];

// ADR 0031 order: profile, photos, Ask. Prove. Ship., path, facts.
// ADR 0030: landscape photos don't fit the portrait fan, so they get their own "Moments" strip.
const MOMENTS = [
  { src: "/images/about/nurture.webp", caption: "NurTURe 2025, Bicol Student Research Summit", alt: "Jerwin with the team at the NurTURe 2025 Bicol Student Research Summit" },
  { src: "/images/about/aideas.webp", caption: "Ai.DEAS for Impact", alt: "Jerwin with the group on stage at Ai.DEAS for Impact" },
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

const PILL_ICON = { "Software engineer": Code2, "web": Globe, "mobile apps": Smartphone } as const;

/**
 * site.headline with its key phrases dressed up like the home bio (2026-12-03): icon pills for the
 * role and what he builds, the AI logo tiles, and "generative" in the italic serif. The words
 * themselves still come from site.headline.
 */
function headline() {
  return site.headline.split(/(Software engineer|web|mobile apps|generative)/).map((part, i) => {
    if (part === "generative")
      return (
        <span key={i}>
          <span className="pill stackpill" tabIndex={0}>
            <AiStack names={["Claude", "ChatGPT", "Gemini"]} />
            <span className="sr-only">(Claude, ChatGPT, Gemini)</span>
          </span>
          <span className="serif">generative</span>
        </span>
      );
    const Icon = PILL_ICON[part as keyof typeof PILL_ICON];
    if (!Icon) return part;
    return (
      <span key={i} className="pill word">
        <Icon className="pill-ic" size={15} aria-hidden="true" />
        {part}
      </span>
    );
  });
}

export default function AboutPage() {
  return (
    <PageShell title="About me">
      <section className="stack-v gap-16">
        <p className="about-headline">{headline()}</p>
      </section>

      <PhotoStack photos={PHOTOS} />
      <section className="moments" aria-label="Moments">
        {MOMENTS.map((m) => (
          <figure className="moment" key={m.src}>
            <Image src={m.src} alt={m.alt} width={1400} height={1050} sizes="(max-width: 700px) 100vw, 320px" />
            <figcaption className="moment-cap">{m.caption}</figcaption>
          </figure>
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
