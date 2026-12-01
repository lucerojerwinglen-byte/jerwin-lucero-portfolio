// The /links page and the sidebar's Links count. Built from the content files, so a new live
// app or public repo shows up by itself. Homepage-only.
import { AtSign, Code2, FileText, Globe, Mail, type LucideIcon } from "lucide-react";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { publicLiveUrl } from "@/lib/home/status";

type Item = { label: string; sub: string; href: string; Icon: LucideIcon };

/** Built from the content files, so a new live app or repo shows up here by itself. */
export const LINKS: { title: string; items: Item[] }[] = [
  {
    title: "Reach me",
    items: [
      { label: "Email", sub: site.email, href: `mailto:${site.email}`, Icon: Mail },
      { label: "GitHub", sub: new URL(site.social.github).pathname.slice(1), href: site.social.github, Icon: Code2 },
      { label: "Résumé PDF", sub: site.resumePdfName, href: site.resumePdfPath, Icon: FileText },
    ],
  },
  {
    title: "Social",
    items: (
      [
        ["Facebook", site.social.facebook],
        ["Instagram", site.social.instagram],
        ["X", site.social.x],
      ] as const
    ).map(([label, href]) => ({ label, sub: new URL(href).host.replace(/^www./, ""), href, Icon: AtSign })),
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

