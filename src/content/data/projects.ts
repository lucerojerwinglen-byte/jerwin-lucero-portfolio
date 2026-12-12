import type { Project } from "@/types/content";

// Order inside each section is the printed order. `note` and `details` are web-only.
export const projects: Project[] = [
  {
    slug: "lovewin",
    title: "Lovewin",
    description:
      "Free, end-to-end-encrypted digital gifts for long-distance couples; the server only ever stores ciphertext.",
    tags: ["SvelteKit", "Cloudflare Workers", "AES-GCM", "Playwright"],
    liveUrl: "https://lovewin.ottie.workers.dev",
    details:
      "Bouquet builder, letters with a sketch pad, photos (EXIF stripped in the browser), voice memos and songs, an optional code lock and unlock time, all checked by the server. Tested on phone and desktop with Vitest and Playwright. Listed on App Builders PH.",
    note: "The key lives after the # in the link, so even I can’t read your gift.",
    section: "selected",
    year: 2026,
  },
  {
    slug: "tambi",
    title: "Tambi",
    description:
      "An installable app that gathers what you want to buy from Shopee, Lazada and TikTok Shop into one shopping plan; 100/100 Lighthouse accessibility on every main screen.",
    tags: ["Next.js", "Supabase"],
    liveUrl: "https://tambiapp.vercel.app",
    details:
      "Save an item by sharing a shop link, and it sorts itself into piles. Buy or Bye swipes, Picks boards, a payday budget, price watch and friends who vote Buy or Skip. Launched publicly in Nov 2026 after a soft launch with test users, a guided tour, Taglish help and a security review. Listed on App Builders PH.",
    note: "The duck holding the orange bag is Tambi.",
    section: "selected",
    year: 2026,
  },
  {
    slug: "roundel",
    title: "Roundel",
    description:
      "Replaces the Windows Alt+Tab switcher with a game-style radial wheel: hover, Tab or scroll to an app, release Alt to switch; 382 tests, 0.01% CPU when idle.",
    tags: ["C#", ".NET 8", "WPF", "Win32"],
    // Live on the Microsoft Store since 2026-12-12 (ADR 0047). The repo stays private (ADR 0045): no Code link.
    liveUrl: "https://apps.microsoft.com/detail/9NBRHMJM38MC",
    section: "selected",
    year: 2026,
  },
  {
    slug: "barato",
    title: "Barato",
    description:
      "Finds the most filling fast-food order for a budget across six Philippine chains, with a hand-written dynamic-programming solver.",
    tags: ["TypeScript", "React", "offline PWA", "GitHub Actions"],
    repoUrl: "https://github.com/lucerojerwinglen-byte/tipid-hacks",
    liveUrl: "https://barato.pages.dev",
    building: true,
    details:
      "A weekly pipeline fetches, checksums, parses and validates prices (30% price-jump and item-count checks) before anything is published; a failed check opens an issue instead of shipping bad data. Runs at $0/month.",
    note: "Ask me why the combo meal is so often the worst deal.",
    section: "selected",
    year: 2026,
  },
  {
    slug: "team-ops-suite",
    title: "CPT Tools",
    description:
      "Eight connected apps for a two-region operations team (case tracking, attendance, scoring, quality audits, forecasting) on one login and database, used daily by 10+ people; 58 recorded architecture decisions.",
    tags: ["React", "Hono", "Cloudflare D1", "Playwright"],
    internal: true,
    note: "Built for my own team. No code or screenshots here: it’s my employer’s.",
    section: "selected",
    year: 2026,
  },
  {
    slug: "cpt-excel-to-dashboard",
    title: "CPT Performance Dashboard",
    description:
      "Excel export to team performance view, entirely in the browser; no data leaves the machine.",
    tags: ["TypeScript", "SheetJS"],
    repoUrl: "https://github.com/lucerojerwinglen-byte/cpt-excel-to-dashboard",
    section: "more",
    year: 2026,
  },
  {
    slug: "pet-flap",
    title: "Pet Flap",
    description: "One-tap flying game starring a photo of your own pet, fully on-device.",
    tags: ["TypeScript"],
    repoUrl: "https://github.com/lucerojerwinglen-byte/pet-flap",
    section: "more",
    year: 2026,
  },
  {
    slug: "biasx",
    title: "BiasX",
    context: "undergraduate thesis",
    description:
      "A feature-based framework for explaining and quantifying gender bias in face classification, using Grad-CAM++ and facial landmark detection.",
    tags: ["Python", "explainable AI", "computer vision"],
    section: "research",
    year: 2024,
  },
  {
    slug: "disaster-preparedness-chatbot",
    title: "Disaster-Preparedness ChatBot",
    description:
      "An LLM-powered question-answering system delivering localized disaster-preparedness information to residents.",
    tags: ["Python", "LLMs", "prompt engineering"],
    section: "research",
    year: 2024,
  },
  {
    slug: "filipino-cuisine-association-analysis",
    title: "Filipino Cuisine Ingredient Analysis",
    description:
      "Ethical web scraping, NLP and association analysis to find the ingredients Filipino dishes share.",
    tags: ["Python", "NLP", "data mining"],
    section: "research",
    year: 2024,
  },
  {
    slug: "inventory-management-system",
    title: "Inventory Management System",
    description: "a normalized SQL library-inventory database",
    tags: ["SQL"],
    section: "also",
    year: 2022,
  },
  {
    slug: "revelio",
    title: "Revelio",
    description: "Revelio, a C program that hides text inside bitmap images",
    tags: ["C"],
    section: "also",
    year: 2021,
  },
];
