---
name: wrap-up
description: End-of-feature / end-of-day routine — make sure everything learned is saved, refresh the repo's project brain, then back up the vault.
disable-model-invocation: true
---

Run these in order and stop to ask if any step needs a decision.

1. **Is everything written down?** Review this session and list anything that only exists
   in the conversation. For each item, save it where the owner's global memory rules say:
   - project decision → `docs/adr/NNNN-*.md` + its line in `docs/adr/README.md`
   - project term → `CONTEXT.md` (or its `docs/context/` file)
   - project-only status/gotcha → this project's auto-memory
   - lesson useful in other projects → `<your-vault>/wiki/lessons/` per the vault's
     "Lesson" operation (check for an existing lesson first)
   - unfinished work → a ticket or a note in project memory
   Repo files (ADRs, `CONTEXT.md`) follow the repo's normal rules: create or edit them, but
   don't commit; propose the commit instead. If nothing is missing, say so.
2. **Refresh the project brain** if this is a repo with `CLAUDE.md`: do what
   `/brain-init refresh` does (read `~/.claude/skills/brain-init/SKILL.md`, step 5). Skip
   in repos without a brain and mention `/brain-init` once.
3. **Back up**: do what `/backup` does (read `~/.claude/skills/backup/SKILL.md`). Running
   `/wrap-up` counts as permission to commit and push the vault repo only.
4. **Report**: a `Step | Status` table, one line per thing saved (what and where), any repo
   commit to propose, then a 2–4 sentence **Summary**.
