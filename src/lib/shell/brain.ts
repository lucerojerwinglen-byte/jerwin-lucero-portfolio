// Server-only: the files shown in the /resources file viewer ("How this site is built").
// Only these paths, all committed to the public repo, are read; nothing else on disk is.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

export interface BrainFile {
  path: string;
  content: string;
  bytes: number;
}

const ROOT_FILES = ["CLAUDE.md", "AGENTS.md", "CONTEXT.md", "DESIGN.md", "PRODUCT.md", "README.md"];
const DIRS = ["docs/adr", "docs/agents"];

/** One of the setup files copied to public/resources/setup/ (ADR 0022), for the same viewer. */
export function setupFile(file: string, root = process.cwd()): BrainFile {
  const full = join(root, "public/resources/setup", file);
  return { path: file, content: readFileSync(full, "utf8"), bytes: statSync(full).size };
}

export function brainFiles(root = process.cwd()): BrainFile[] {
  const paths = [
    ...ROOT_FILES,
    ...DIRS.flatMap((d) =>
      readdirSync(join(root, d))
        .filter((f) => f.endsWith(".md"))
        .sort()
        .map((f) => `${d}/${f}`),
    ),
  ];
  return paths.map((path) => {
    const full = join(root, path);
    return { path, content: readFileSync(full, "utf8"), bytes: statSync(full).size };
  });
}
