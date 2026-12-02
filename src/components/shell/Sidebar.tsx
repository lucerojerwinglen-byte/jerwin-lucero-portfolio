"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { flushSync } from "react-dom";
import { useEffect, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import {
  Award,
  Briefcase,
  BriefcaseBusiness,
  Contrast,
  FileText,
  House,
  Layers,
  LayoutGrid,
  Link2,
  Mail,
  Menu,
  Volume2,
  VolumeX,
  PanelLeftClose,
  PanelLeftOpen,
  User,
  type LucideIcon,
} from "lucide-react";
import { site } from "@/content/data/site";
import { projects } from "@/content/data/projects";
import { certTotal } from "@/content/home/home";
import { stackTotal } from "@/content/home/stack-layers";
import { linkCount } from "@/content/home/links";
import { DisplayPanel } from "@/components/home/DisplayPanel";
import { PixelName } from "./PixelName";
import { StudioPanel } from "./StudioPanel";
import { Poke } from "./Poke";
import { switchTheme } from "@/lib/shell/theme";
import { isMuted, play, setMuted, subscribeSound } from "@/lib/shell/sound";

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


interface Item {
  href: string;
  label: string;
  Icon: LucideIcon;
  count?: number;
}

const stackCount = stackTotal;

interface Group {
  title: string;
  items: Item[];
}

/**
 * ADR 0023: every page is always visible, in three labelled groups (replaces the "More" fold of
 * ADR 0012).
 */
const GROUPS: Group[] = [
  {
    title: "Me",
    items: [
      { href: "/", label: "Home", Icon: House },
      { href: "/about", label: "About me", Icon: User },
      { href: "/services", label: "Services", Icon: BriefcaseBusiness },
    ],
  },
  {
    title: "Work",
    items: [
      { href: "/projects", label: "Projects", Icon: LayoutGrid, count: projects.length },
      { href: "/experience", label: "Experience", Icon: Briefcase },
      { href: "/links", label: "Links", Icon: Link2, count: linkCount },
    ],
  },
  {
    title: "Toolkit",
    items: [
      { href: "/stack", label: "Stack", Icon: Layers, count: stackCount },
      { href: "/certifications", label: "Certifications", Icon: Award, count: certTotal },
      { href: "/resources", label: "Resources", Icon: FileText },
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
  const pathname = usePathname();
  const muted = useSyncExternalStore(subscribeSound, isMuted, () => false);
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
  const toggleTheme = () => {
    play("ui", resolvedTheme === "dark" ? "toggle-off" : "toggle-on", 0.4);
    switchTheme(() =>
      flushSync(() => setTheme(resolvedTheme === "dark" ? "light" : "dark")),
    );
  };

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
            {GROUPS.map(({ title, items }) => (
              <div className="nav-group" role="group" aria-labelledby={`nav-${title}`} key={title}>
                <span className="nav-label" id={`nav-${title}`}>
                  {title}
                </span>
                {items.map(({ href, label, Icon, count }) => (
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
            ))}
          </nav>

          <Poke />

          <div className="sidebar-foot">
            <div className="foot-grid">
              <button
                type="button"
                className="foot-tool"
                data-sound
                aria-label={muted ? "Turn sound on" : "Turn sound off"}
                aria-pressed={!muted}
                onClick={() => setMuted(!muted)}
              >
                {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
                Sound
              </button>
              <button type="button" className="foot-tool" data-sound aria-label="Toggle dark mode" onClick={toggleTheme}>
                <Contrast
                  size={16}
                  aria-hidden="true"
                  style={{
                    rotate: mounted && resolvedTheme === "dark" ? "180deg" : "0deg",
                    transition: "rotate .3s",
                  }}
                />
                Theme
              </button>
              <DisplayPanel />
              <StudioPanel />
            </div>
            <div className="foot-meta">
              <span>© {site.shortName}</span>
              <span className="foot-links">
                <button type="button" popoverTarget="contact" className="foot-btn" aria-label="Contact">
                  <Mail size={16} aria-hidden="true" />
                </button>
                <a href={site.social.github} target="_blank" rel="noreferrer" className="foot-btn" aria-label="GitHub">
                  <GithubMark />
                </a>
              </span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
