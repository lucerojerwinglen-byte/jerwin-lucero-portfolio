"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { flushSync } from "react-dom";
import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import {
  Award,
  BookOpen,
  Briefcase,
  BriefcaseBusiness,
  Contrast,
  FileText,
  Laptop,
  Layers,
  LayoutGrid,
  Link2,
  Mail,
  Menu,
  Newspaper,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Search,
  ShoppingBag,
  User,
  Users,
  Video,
} from "lucide-react";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { credentials } from "@/content/data/credentials";
import { anthropicCerts, soonPages, toolsIUse } from "@/content/home/home";
import { skills } from "@/content/data/skills";
import { gear } from "@/content/home/pages";
import { linkCount } from "@/content/home/links";
import { usePresence } from "@/components/web/usePresence";
import { openOverlay } from "@/components/home/events";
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
  href?: string;
  label: string;
  Icon: typeof ShoppingBag;
  count?: number;
  /** Opens an overlay instead of navigating. */
  overlay?: "ask";
  kbd?: string;
}

const stackCount =
  skills.reduce((n, g) => n + g.items.length, 0) + toolsIUse.length;

/** The reference's three groups: what's on offer, things to explore, the portfolio itself. */
const GROUPS: { label?: string; items: Item[] }[] = [
  {
    items: [
      { href: "/consulting", label: "Consulting", Icon: BriefcaseBusiness },
      { href: "/webinars", label: "Webinars", Icon: Video },
      { href: "/courses", label: "Courses", Icon: BookOpen },
      { href: "/shop", label: "Shop", Icon: ShoppingBag },
    ],
  },
  {
    label: "Explore",
    items: [
      { href: "/links", label: "Links", Icon: Link2, count: linkCount },
      { href: "/blog", label: "Writing", Icon: Newspaper },
      {
        href: "/gear",
        label: "Gear",
        Icon: Laptop,
        count: gear.length || undefined,
      },
      { href: "/resources", label: "Resources", Icon: FileText },
      ...soonPages.map((p) => ({
        href: `/${p.slug}`,
        label: p.title,
        Icon: Users,
      })),
    ],
  },
  {
    label: "Portfolio",
    items: [
      { href: "/about", label: "More about me", Icon: User },
      {
        href: "/projects",
        label: "Projects",
        Icon: LayoutGrid,
        count: projects.length,
      },
      { href: "/stack", label: "Stack", Icon: Layers, count: stackCount },
      { href: "/experience", label: "Experience", Icon: Briefcase },
      {
        href: "/certifications",
        label: "Certifications",
        Icon: Award,
        count: certCount,
      },
      { href: "/resume", label: "Résumé", Icon: ScrollText },
      { label: "Ask", Icon: Search, overlay: "ask", kbd: "Alt K" },
    ],
  },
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

  const current = (href?: string) =>
    href &&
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
        data-tour="nav"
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
            {GROUPS.map((group) => (
              <div className="nav-group" key={group.label ?? "main"}>
                {group.label && (
                  <span className="nav-label">{group.label}</span>
                )}
                {group.items.map(
                  ({ href, label, Icon, count, overlay, kbd }) =>
                    overlay ? (
                      <button
                        type="button"
                        className="nav-link"
                        data-tour="keys"
                        key={label}
                        onClick={() => {
                          close();
                          openOverlay(overlay);
                        }}
                      >
                        <Icon size={17} aria-hidden="true" />
                        {label}
                        {kbd && <span className="nav-kbd">{kbd}</span>}
                      </button>
                    ) : (
                      <Link
                        className="nav-link"
                        href={href!}
                        key={label}
                        onClick={close}
                        aria-current={current(href) ? "page" : undefined}
                      >
                        <Icon size={17} aria-hidden="true" />
                        {label}
                        {count !== undefined && (
                          <span className="nav-count">{count}</span>
                        )}
                      </Link>
                    ),
                )}
              </div>
            ))}
          </nav>

          <Poke />

          <div className="sidebar-foot">
            <div className="sidebar-foot-text">
              <span>GMT+8</span>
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
