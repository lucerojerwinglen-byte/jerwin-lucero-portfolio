// The /links page and the sidebar's Links count. Built from the content files, so a new live
// app or public repo shows up by itself. Homepage-only.
import { Code2, FileText, Globe, Mail, type LucideIcon } from "lucide-react";
import { siFacebook, siGithub, siInstagram, siX, type SimpleIcon } from "simple-icons";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { publicLiveUrl } from "@/lib/home/status";

/** `brand`: a network's own logo (simple-icons), shown on a black round button like the homepage socials. */
type Item = { label: string; sub: string; href: string; Icon: LucideIcon; brand?: SimpleIcon };

const host = (href: string) => new URL(href).host.replace(/^www./, "");

/** Built from the content files, so a new live app or repo shows up here by itself. */
export const LINKS: { title: string; items: Item[] }[] = [
  {
    title: "Reach me",
    items: [
      { label: "Email", sub: site.email, href: `mailto:${site.email}`, Icon: Mail },
      { label: "GitHub", sub: new URL(site.social.github).pathname.slice(1), href: site.social.github, Icon: Code2, brand: siGithub },
      { label: "Résumé PDF", sub: site.resumePdfName, href: site.resumePdfPath, Icon: FileText },
    ],
  },
  {
    title: "Social",
    items: [
      { label: "Facebook", sub: host(site.social.facebook), href: site.social.facebook, Icon: Globe, brand: siFacebook },
      { label: "Instagram", sub: host(site.social.instagram), href: site.social.instagram, Icon: Globe, brand: siInstagram },
      { label: "X", sub: host(site.social.x), href: site.social.x, Icon: Globe, brand: siX },
    ],
  },
  {
    title: "Live apps",
    items: projects
      .filter((p) => publicLiveUrl(p))
      .map((p) => ({ label: p.title, sub: new URL(p.liveUrl!).host, href: p.liveUrl!, Icon: Globe })),
  },
  {
    title: "Code",
    items: projects
      .filter((p) => p.repoUrl)
      .map((p) => ({ label: p.title, sub: new URL(p.repoUrl!).pathname.slice(1), href: p.repoUrl!, Icon: Code2 })),
  },
];

export const linkCount = LINKS.reduce((n, g) => n + g.items.length, 0);

