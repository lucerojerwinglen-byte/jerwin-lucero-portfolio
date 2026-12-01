// Server component, no JavaScript. Round 4 (ADR 0016): the socials are plain black round buttons.
// Under the hero photo the name shows on hover or focus; at the bottom (`labeled`) every name
// shows all the time, his call: "no need to hover to expand".
import { Mail } from "lucide-react";
import { siFacebook, siGithub, siInstagram, siX, type SimpleIcon } from "simple-icons";
import { site } from "@/content/data/site";

const LINKS: { label: string; href: string; icon: SimpleIcon | "mail" }[] = [
  { label: "GitHub", href: site.social.github, icon: siGithub },
  { label: "Facebook", href: site.social.facebook, icon: siFacebook },
  { label: "Instagram", href: site.social.instagram, icon: siInstagram },
  { label: "X", href: site.social.x, icon: siX },
  { label: "Email", href: `mailto:${site.email}`, icon: "mail" },
];

export function SocialLinks({ labeled = false }: { labeled?: boolean }) {
  return (
    <nav className={`socials${labeled ? " soc-labeled" : ""}`} aria-label="Social links">
      {LINKS.map((l) => (
        <a
          key={l.label}
          className="soc-link"
          href={l.href}
          {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
        >
          <span className="soc" aria-hidden="true">
            {l.icon === "mail" ? (
              <Mail />
            ) : (
              <svg viewBox="0 0 24 24" fill="currentColor">
                <path d={l.icon.path} />
              </svg>
            )}
          </span>
          <span className="soc-name">{l.label}</span>
        </a>
      ))}
    </nav>
  );
}
