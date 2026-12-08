import type { Project } from "@/types/content";

/** The one-word badge a project wears everywhere (carousel, rows, project sheet). */
export function projectStatus(p: Project): "Internal" | "Building" | "Coming soon" | "Live" | "Open source" | string {
  if (p.internal) return "Internal";
  if (p.building) return "Building";
  if (p.comingSoon) return "Coming soon";
  if (p.liveUrl) return "Live";
  return p.repoUrl ? "Open source" : p.tags[0];
}

/** The live link a visitor may see: none until a project launches (ADR 0015: Barato). */
export const publicLiveUrl = (p: Project) => (p.building ? undefined : p.liveUrl);
