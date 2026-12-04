import type { SkillGroup } from "@/types/content";

// `usedIn` lists where each skill genuinely shows: entry ids are project slugs or experience
// ids. No page reads it right now (the homepage Stack dropped its "used in" links in round 2);
// it is kept, accurate, for a future link. A skill with no entry simply has none.
export const skills: SkillGroup[] = [
  {
    category: "Languages",
    items: [
      { name: "Python", usedIn: ["biasx", "disaster-preparedness-chatbot", "filipino-cuisine-association-analysis"] },
      { name: "TypeScript", usedIn: ["lovewin", "barato", "team-ops-suite", "cpt-excel-to-dashboard", "pet-flap"] },
      { name: "SQL", usedIn: ["team-ops-suite", "inventory-management-system"] },
      { name: "Java" },
      { name: "C", usedIn: ["revelio"] },
      { name: "C#", usedIn: ["roundel"] },
      { name: ".NET", usedIn: ["roundel"] },
    ],
  },
  {
    category: "Testing",
    items: [
      { name: "pytest" },
      { name: "Vitest", usedIn: ["lovewin", "team-ops-suite"] },
      { name: "Playwright (end-to-end)", usedIn: ["lovewin", "team-ops-suite"] },
      { name: "unit & integration testing", usedIn: ["lovewin", "team-ops-suite"] },
      { name: "manual testing", usedIn: ["bu-nlp"] },
    ],
  },
  {
    category: "Web",
    items: [
      { name: "React", usedIn: ["barato", "team-ops-suite"] },
      { name: "Next.js", usedIn: ["tambi"] },
      { name: "SvelteKit", usedIn: ["lovewin"] },
      { name: "Hono", usedIn: ["team-ops-suite"] },
      { name: "WPF", usedIn: ["roundel"] },
      { name: "Tailwind CSS" },
    ],
  },
  {
    category: "Data & cloud",
    items: [
      { name: "Cloudflare Workers, D1 & KV", usedIn: ["lovewin", "team-ops-suite"] },
      { name: "Supabase", usedIn: ["tambi"] },
      { name: "Drizzle ORM" },
      { name: "GitHub Actions", usedIn: ["barato", "roundel"] },
      { name: "Vercel" },
    ],
  },
  {
    category: "AI / ML",
    items: [
      { name: "Claude" },
      { name: "ChatGPT" },
      { name: "Gemini" },
      { name: "generative AI & LLMs", usedIn: ["disaster-preparedness-chatbot"] },
      { name: "Prompt engineering", usedIn: ["disaster-preparedness-chatbot"] },
      { name: "explainable AI", usedIn: ["biasx"] },
      { name: "NLP", usedIn: ["filipino-cuisine-association-analysis", "bu-nlp"] },
      { name: "AI-assisted development" },
    ],
  },
  {
    category: "Tools",
    items: [
      { name: "Workday (HRIS)", usedIn: ["sagility"] },
      { name: "Git & GitHub" },
      { name: "WordPress", usedIn: ["bu-nlp"] },
      { name: "MS Office" },
    ],
  },
];
