// Server component, no JavaScript. /certifications, "Issuer groups" (2026-12-01, ADR 0019): the
// homepage section at full length. Anthropic's four certificates are one group whose stack fans
// out when pointed at, each listed with its verify and PDF links; every other credential gets
// its own card with its issuer's logo, or the award icon when there is none (never a letter).
import { Award } from "lucide-react";
import { LogoMark } from "@/components/home/Logo";
import { requireLogo } from "@/lib/logos";
import { credentials } from "@/content/data/credentials";
import { anthropicCerts, issuerLogo } from "@/content/home/home";

const KIND = { certification: "Certification", seminar: "Seminar" } as const;

export function CertificationGroups() {
  const fanned = [...anthropicCerts].reverse(); // oldest at the back, newest on top
  return (
    <div className="stack-v gap-16">
      <section className="cert-group" tabIndex={0} aria-labelledby="cert-anthropic">
        <span className="cert-issuer">
          <span className="cert-logo">
            <LogoMark spec={requireLogo("Anthropic")} label="Anthropic" />
          </span>
          <span className="stack-v">
            <h2 className="row-title" id="cert-anthropic">
              Anthropic
            </h2>
            <span className="cert-meta">
              {anthropicCerts.length} courses · {anthropicCerts[0].date} · verifiable
            </span>
          </span>
        </span>
        <div className="cert-deck" aria-hidden="true">
          {fanned.map((c, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- fixed-size thumbnails of local files
            <img key={c.title} src={c.thumb} alt="" loading="lazy" style={{ "--i": i } as React.CSSProperties} />
          ))}
        </div>
        <ul className="cert-list">
          {anthropicCerts.map((c) => (
            <li key={c.title}>
              <span>{c.title}</span>
              <span className="row-links">
                <a className="row-tag underline" href={c.verifyUrl} target="_blank" rel="noreferrer">
                  verify ↗<span className="sr-only"> {c.title}</span>
                </a>
                <a className="row-tag underline" href={c.pdfPath} target="_blank" rel="noreferrer">
                  pdf ↗<span className="sr-only"> {c.title}</span>
                </a>
              </span>
            </li>
          ))}
        </ul>
      </section>
      <div className="cert-pair">
        {credentials.map((c) => {
          const logo = issuerLogo(c.issuer);
          return (
            <div className="cert-one" key={c.title}>
              <span className={`cert-one-logo${logo ? "" : " cert-one-icon"}`}>
                {/* eslint-disable-next-line @next/next/no-img-element -- small local issuer logo */}
                {logo ? <img src={logo} alt="" /> : <Award size={22} aria-hidden="true" />}
              </span>
              <span className="stack-v">
                <span className="row-title">{c.title}</span>
                <span className="cert-meta">
                  {c.issuer} · {c.date}
                </span>
                <span className="cert-kind">{KIND[c.kind]}</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
