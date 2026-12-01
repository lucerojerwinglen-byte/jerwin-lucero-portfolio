// /resources content (ADR 0022), from Jerwin's vault: his own skills' descriptions and his
// playbook files. The tools are listed by name only (his call).

/** His own Claude Code skills; `scripts/copy-resources.ts` publishes each as /resources/skills/<name>.md. */
export const ownSkills: { name: string; note: string }[] = [
  { name: "brain-init", note: "Gives a repo a “project brain”: glossary, decision log and working rules" },
  { name: "kickoff-new", note: "Starts a new project: grill the idea in docs, no code yet" },
  { name: "kickoff-existing", note: "Starts work in an existing project: read first, then grill the change" },
  { name: "one-sitting", note: "Builds one whole feature in a session, with a plan check and small steps" },
  { name: "explain-diff", note: "Walks through a change in plain English before I accept it" },
  { name: "git-audit", note: "Checks a repo for committed secrets or data and .gitignore gaps" },
  { name: "before-clear", note: "Checks nothing lives only in the chat before I clear it" },
  { name: "wrap-up", note: "End of a feature: save what was learned, refresh the brain, back up" },
  { name: "backup", note: "Backs up my second brain and Claude setup to a private repo" },
];

/** His playbook files, published under /resources/setup/. */
export const setupFiles: { file: string; title: string; note: string }[] = [
  { file: "senior-loop.md", title: "Senior loop", note: "The working agreement every repo’s agent follows: one ticket at a time, test first, explain, stop" },
  { file: "kickoff-prompts.md", title: "Kickoff prompts", note: "What to type, and when: my cheat sheet for every stage of a project" },
  { file: "handoff-note.md", title: "Handoff note", note: "The two-minute note a web session leaves me: what changed, what was proven, what to run" },
];
