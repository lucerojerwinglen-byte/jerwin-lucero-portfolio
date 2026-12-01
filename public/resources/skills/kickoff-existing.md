---
name: kickoff-existing
description: Start new work in an existing project the senior-loop way — orient without changing anything, then grill the change against what's already there.
argument-hint: "What you want to add or change"
disable-model-invocation: true
---

Read `docs/agents/senior-loop.md` before responding (if missing, suggest `/brain-init`
once, then continue). We follow that loop.

**Orient first, change nothing.** Read the project brain (`CONTEXT.md`,
`docs/adr/README.md`, project memory) and only the code needed, then report:
- What this project does and how it's structured
- The three or four files that matter most, and why
- What test setup exists, if any
- Anything in `CONTEXT.md` or the ADR index that no longer matches the actual code
- Anything fragile or half-finished: list it, don't fix it

**Then the change the owner wants:**

$ARGUMENTS

(If empty, ask for it in one or two sentences.)

Run `/grill-with-docs` on it. Grill on how this interacts with what's already there, not
just the feature in isolation; he cares most about **what it could break**. Check the
Lessons section of `<your-vault>/index.md` for relevant lessons. One question at a
time, with a recommended answer and a concrete example for technical trade-offs.

Stop after grilling. Next steps are `/to-spec` then `/to-tickets` in this same window.
