---
name: before-clear
description: Check that nothing from this session lives only in the conversation before running /clear.
disable-model-invocation: true
---

Before the owner runs `/clear`: list everything decided, learned or left unfinished in this
session that is **not yet written** into one of:
- `CONTEXT.md` (or its `docs/context/` file): terms
- an ADR **and** its line in `docs/adr/README.md`: decisions
- a ticket on the issue tracker: work still to do
- project auto-memory: project status or gotchas
- `<your-vault>/wiki/lessons/`: lessons useful in other projects

Show it as a short table (item | where it should go). Then ask: "Save these now?" On yes,
save them (repo files: edit but don't commit, propose the commit). If nothing is missing,
say "Safe to /clear."
