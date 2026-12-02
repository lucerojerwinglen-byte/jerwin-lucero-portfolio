import { skills } from "@/content/data/skills";
import { toolsIUse } from "./home";

/*
 * /stack (ADR 0031): the stack as plates stacked one over the other. Each plate is one of the
 * skill groups in skills.ts, in the order a visitor meets them: what people touch, where it lives,
 * the AI inside, the checks, the tools, and the languages everything is written in.
 */

export type Layer = { id: string; name: string; blurb: string; items: string[] };

const group = (category: string) => skills.find((g) => g.category === category)?.items.map((i) => i.name) ?? [];

/** AI assistants first, then the AI skills; ChatGPT and Gemini live here, not in Tools. */
const ai = group("AI / ML");
const inAi = new Set(ai);

const tools = [...group("Tools"), ...toolsIUse].filter((n) => !inAi.has(n));

export const stackLayers: Layer[] = [
  { id: "interface", name: "Interface", blurb: "What people touch", items: group("Web") },
  { id: "data", name: "Server & data", blurb: "Where it lives", items: group("Data & cloud") },
  { id: "ai", name: "AI", blurb: "What makes it smart", items: ai },
  { id: "quality", name: "Quality", blurb: "Proof it works", items: group("Testing") },
  { id: "tools", name: "Tools", blurb: "What I build with", items: [...new Set(tools)] },
  { id: "languages", name: "Languages", blurb: "How it is written", items: group("Languages") },
];

/** How many different languages, frameworks and tools the stack shows (a name on two plates counts once). */
export const stackTotal = new Set(stackLayers.flatMap((l) => l.items)).size;
