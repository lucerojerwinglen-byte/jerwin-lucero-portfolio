import type { ExperienceItem } from "@/types/content";

// From Jerwin's November 2026 CV, made general (round 2, ADR 0012): the tailoring for one
// application is left out. `stack` is the logos dealt out of each row's date (Deal.tsx).
export const experience: ExperienceItem[] = [
  {
    id: "sagility",
    org: "Sagility",
    role: "Workday Transactions Analyst",
    period: "Aug 2025 — present",
    start: "2025-08",
    location: "Quezon City (hybrid)",
    bullets: [
      "System owner, CPT Tools: led my team’s move from Excel trackers to eight connected apps I built (case tracking, attendance, scoring, quality audits, forecasting) on one login and one database, now used daily by 10+ users across two regions, documented with 58 recorded design decisions.",
      "Ran the rollout end to end: demoed the system on calls, wrote short how-to guides, and remain the go-to person for questions, fixes and change requests.",
      "Process HR record changes in Workday (job changes, transfers, terminations), checking every request for completeness and accuracy before it goes live.",
      "Keep audit-ready logs; flag anomalies and escalate failed transactions per protocol; support quality checks and process audits.",
      "Built a performance dashboard that turns Excel exports into team reports entirely in the browser, so confidential data never leaves the machine.",
      "Onboarded and coached new teammates on Workday transaction processing.",
    ],
    stack: ["Workday", "TypeScript", "React", "Hono", "Cloudflare Workers", "Playwright", "SheetJS"],
    note: "Where I learned that a blank cell can mean three different things.",
  },
  {
    id: "independent",
    org: "Independent web apps & websites",
    role: "Web Developer & Product Owner",
    period: "2026 — present",
    bullets: [
      "Design and build websites for small-business clients, from their brand and content to a fast, mobile-friendly site.",
      "Tambi, launched publicly in Nov 2026: an installable app that gathers items from Shopee, Lazada and TikTok Shop into one shopping plan. Scores 100/100 on Lighthouse accessibility across all 10 main screens; listed on App Builders PH.",
      "Designed Tambi’s onboarding for first-time users: a guided tour, plain-language Taglish help, in-app feedback, and an owner dashboard that reports active users and feedback.",
      "Ran Tambi’s launch: soft launch with test users, install guides for iPhone and Android, an FAQ, a promo video and poster, and a security review that protects every user’s data.",
      "Lovewin: free, privacy-first digital gifts, encrypted on the device so the server never sees personal content; listed on App Builders PH.",
      "Roundel: a Windows desktop app in C# / .NET 8 (WPF, Win32 interop) that replaces Alt+Tab with a radial app switcher; 241 automated tests, a measured 4 ms switch and 0.01% idle CPU, shipped as a self-contained installer built by CI.",
    ],
    stack: ["Next.js", "SvelteKit", "Supabase", "Cloudflare Workers", "Vercel", "Playwright", "C#"],
  },
  {
    id: "bu-nlp",
    org: "Bicol University NLP lab",
    role: "On-the-Job Trainee",
    period: "2024",
    summary:
      "Co-developed the e-Participation 2.0 website on WordPress; tested the BOSESKO mobile and web app before release and reported issues to the developers; supported lab research.",
    stack: ["WordPress", "manual testing"],
  },
];
