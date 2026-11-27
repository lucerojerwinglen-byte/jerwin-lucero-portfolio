"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { flushSync } from "react-dom";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  Award,
  Briefcase,
  BriefcaseBusiness,
  ChevronDown,
  Contrast,
  FileText,
  House,
  Laptop,
  Layers,
  LayoutGrid,
  Link2,
  Mail,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  Users,
  type LucideIcon,
} from "lucide-react";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { credentials } from "@/content/data/credentials";
import { anthropicCerts, toolsIUse } from "@/content/home/home";
import { skills } from "@/content/data/skills";
import { gear } from "@/content/home/pages";
import { linkCount } from "@/content/home/links";
import { usePresence } from "@/components/web/usePresence";
import { DisplayPanel } from "@/components/home/DisplayPanel";
import { PixelName } from "./PixelName";
import { Poke } from "./Poke";
import { switchTheme } from "@/lib/shell/theme";

/** The GitHub mark, inlined: the repo's logo helper is server-only on purpose. */
function GithubMark() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
    >
      <path d="M12 .5C5.37.5 0 5.87 0 12.5c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.03c-3.34.73-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.24 1.84 1.24 1.07 1.84 2.81 1.31 3.5 1-.11-.78-.42-1.31-.76-1.61-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.13-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 0 1 6.01 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.25 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.49 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.21.7.83.58C20.57 22.29 24 17.79 24 12.5 24 5.87 18.63.5 12 .5Z" />
    </svg>
  );
}

const certCount =
  credentials.filter((c) => c.kind === "certification").length +
  anthropicCerts.length;

interface Item {
  href: string;
  label: string;
  Icon: LucideIcon;
  count?: number;
}

const stackCount =
  skills.reduce((n, g) => n + g.items.length, 0) + toolsIUse.length;

/**
 * Round 2 (ADR 0012), layout A: the five pages most visitors want, in the order they look for
 * them, then everything else folded under "More" so the list stays short.
 */
const MAIN: Item[] = [
  { href: "/", label: "Home", Icon: House },
  { href: "/projects", label: "Projects", Icon: LayoutGrid, count: projects.length },
  { href: "/about", label: "About me", Icon: User },
  { href: "/blog", label: "Blog", Icon: Newspaper },
  { href: "/services", label: "Services", Icon: BriefcaseBusiness },
];

const MORE: Item[] = [
  { href: "/experience", label: "Experience", Icon: Briefcase },
  { href: "/stack", label: "Stack", Icon: Layers, count: stackCount },
  { href: "/certifications", label: "Certifications", Icon: Award, count: certCount },
  { href: "/collabs", label: "Collabs", Icon: Users },
  { href: "/links", label: "Links", Icon: Link2, count: linkCount },
  { href: "/gear", label: "Gear", Icon: Laptop, count: gear.length || undefined },
  { href: "/resources", label: "Resources", Icon: FileText },
];

/**
 * The floating sidebar card: a rounded shell holding an inset panel, so it reads as
 * an object resting on the page rather than a chrome edge.
 *
 * Desktop: sticky, collapsible to a single floating button.
 * Phones (≤900px): a sticky top bar with a hamburger that slides the same card in
 * over a scrim.
 */
export function Sidebar() {
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();
  const viewers = usePresence();
  const pathname = usePathname();
  // More opens by itself on one of its own pages, so the current page is never hidden.
  const inMore = MORE.some((i) => pathname.startsWith(i.href));
  const [moreOpen, setMoreOpen] = useState(inMore);
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    if (inMore) setMoreOpen(true);
  }

  // The theme is only knowable in the browser; render the switch neutral until then.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => setOpen(false);
  const toggleTheme = () =>
    switchTheme(() =>
      flushSync(() => setTheme(resolvedTheme === "dark" ? "light" : "dark")),
    );

  const current = (href: string) =>
    !href.includes("#") &&
    (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <>
      {/* On phones only the homepage has this bar; inner pages lead with "← Home" (the reference's way). */}
      {pathname === "/" && (
        <div className="mobile-bar">
          <button
            type="button"
            className="icon-btn"
            aria-expanded={open}
            aria-controls="sidebar"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu size={20} aria-hidden="true" />
          </button>
          <Link className="mobile-bar-name" href="/">
            {site.shortName}
          </Link>
        </div>
      )}

      {open && <div className="scrim" onClick={close} aria-hidden="true" />}

      {collapsed && (
        <button
          type="button"
          className="icon-btn sidebar-expand"
          aria-label="Expand sidebar"
          onClick={() => setCollapsed(false)}
        >
          <PanelLeftOpen size={20} aria-hidden="true" />
        </button>
      )}

      <aside
        className={`sidebar${pathname === "/" ? "" : " sidebar-sub"}${open ? " is-open" : ""}${collapsed ? " is-collapsed" : ""}`}
        id="sidebar"
      >
        <div className="sidebar-panel">
          <div className="sidebar-top">
            <Link className="sidebar-name" href="/" onClick={close}>
              <PixelName text={site.shortName} />
            </Link>
            <button
              type="button"
              className="icon-btn"
              aria-label="Collapse sidebar"
              onClick={() => {
                setCollapsed(true);
                close();
              }}
            >
              <PanelLeftClose size={20} aria-hidden="true" />
            </button>
          </div>

          <button type="button" popoverTarget="contact" className="sidebar-cta">
            <Mail size={17} aria-hidden="true" />
            <span className="sidebar-cta-label">Contact</span>
          </button>

          <nav aria-label="Main" className="nav">
            <div className="nav-group">
              {MAIN.map(({ href, label, Icon, count }) => (
                <Link
                  className="nav-link"
                  href={href}
                  key={label}
                  onClick={close}
                  aria-current={current(href) ? "page" : undefined}
                >
                  <Icon size={17} aria-hidden="true" />
                  {label}
                  {count !== undefined && <span className="nav-count">{count}</span>}
                </Link>
              ))}
            </div>
            <div className="nav-group">
              <button
                type="button"
                className="nav-more"
                aria-expanded={moreOpen}
                aria-controls="nav-more"
                onClick={() => setMoreOpen((o) => !o)}
              >
                More
                <ChevronDown size={15} aria-hidden="true" />
              </button>
              <div className="nav-more-list" id="nav-more" data-open={moreOpen} inert={!moreOpen}>
                <div>
                  {MORE.map(({ href, label, Icon, count }) => (
                    <Link
                      className="nav-link"
                      href={href}
                      key={label}
                      onClick={close}
                      aria-current={current(href) ? "page" : undefined}
                    >
                      <Icon size={17} aria-hidden="true" />
                      {label}
                      {count !== undefined && <span className="nav-count">{count}</span>}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </nav>

          <Poke />

          <div className="sidebar-foot">
            <div className="sidebar-foot-text">
              {viewers !== null && viewers > 0 && (
                <span className="sidebar-foot-place">{viewers} reading</span>
              )}
            </div>
            <button
              type="button"
              className="foot-btn"
              aria-label="Toggle dark mode"
              onClick={toggleTheme}
            >
              <Contrast
                size={16}
                aria-hidden="true"
                style={{
                  rotate:
                    mounted && resolvedTheme === "dark" ? "180deg" : "0deg",
                  transition: "rotate .3s",
                }}
              />
            </button>
            <button
              type="button"
              popoverTarget="contact"
              className="foot-btn"
              aria-label="Contact"
            >
              <Mail size={16} aria-hidden="true" />
            </button>
            <DisplayPanel />
            <a
              href={site.social.github}
              target="_blank"
              rel="noreferrer"
              className="foot-btn"
              aria-label="GitHub"
            >
              <GithubMark />
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}
