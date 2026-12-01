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

export default function AboutPage() {
  return (
    <PageShell title="More about me">
      <PhotoStack photos={PHOTOS} />
      <section className="stack-v gap-16">
        <div className="stack-v" style={{ gap: 2 }}>
          <span className="identity-name">{site.shortName}</span>
          <span className="identity-role">AI-native full-stack developer</span>
        </div>
        <p className="lead">{plain(hero.paragraphs[0])}</p>
        <p className="lead">{site.summary}</p>
        <p className="lead">{plain(hero.paragraphs[1])}</p>
      </section>
      <section className="stack-v gap-16">
        <h2 className="label">Facts</h2>
        <div className="stack-v">
          <div className="kv">
            <span>Day job</span>
            <span>{site.title}</span>
          </div>
          <div className="kv">
            <span>Based in</span>
            <span>{site.location}</span>
          </div>
          {education.map((e) => (
            <div className="kv" key={e.credential}>
              <span>{e.period}</span>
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
