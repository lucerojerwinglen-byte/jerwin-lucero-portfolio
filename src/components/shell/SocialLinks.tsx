// Server component. Under the hero photo (the default) it is a slim glass capsule with a sliding
// highlight (`SocialCapsule`, ADR 0031). At the bottom of the home page (`labeled`) it is the plain
// row of round buttons with every name showing, his call: "no need to hover to expand".
import { Mail } from "lucide-react";
import { siFacebook, siGithub, siInstagram, siX, type SimpleIcon } from "simple-icons";
import { site } from "@/content/data/site";
import { SocialCapsule } from "./SocialCapsule";

const LINKS: { label: string; handle: string; href: string; icon: SimpleIcon | "mail" }[] = [
  { label: "GitHub", handle: `github.com/${site.social.github.split("/").pop()}`, href: site.social.github, icon: siGithub },
  { label: "Facebook", handle: "Jerwin Lucero", href: site.social.facebook, icon: siFacebook },
  { label: "Instagram", handle: `@${site.social.instagram.split("/").pop()}`, href: site.social.instagram, icon: siInstagram },
  { label: "X", handle: `@${site.social.x.split("/").pop()}`, href: site.social.x, icon: siX },
  { label: "Email", handle: site.email, href: `mailto:${site.email}`, icon: "mail" },
];

export function SocialLinks({ labeled = false }: { labeled?: boolean }) {
  if (!labeled) {
    return <SocialCapsule items={LINKS.map((l) => ({ label: l.label, handle: l.handle, href: l.href, path: l.icon === "mail" ? undefined : l.icon.path }))} />;
  }
  return (
    <nav className="socials soc-labeled" aria-label="Social links">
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
