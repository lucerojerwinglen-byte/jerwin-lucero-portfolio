# Web-session handoff note

Claude fills this in at the **end of every Claude Code web session** and puts it in the
PR description (or, if no PR was opened, in its last message). It is written for the owner
reading at home, not for another agent. Plain language, short, honest.

The goal: in two minutes at home, the owner knows what changed, what was actually proven,
and exactly what to run. Never write "should work" for something that was not run.

---

## Handoff note

**Branch:** `claude/<name>` · **Base:** `main` · **Commits:** `<n>` (`<first-sha>..<last-sha>`)

### What changed
1–3 plain sentences. What the user would notice, not a file list.

### Checked (proof)
| Check | Command | Result |
|---|---|---|
| e.g. unit tests | `npm test` | ✅ 42 passed / ❌ 2 failed (paste the failing names) |

Only list checks that were really run in this session. If a check could not run on the
web (needs laptop-only files, secrets, or a network the web VM lacks), say so here.

### Not checked / not done
- Anything skipped, stubbed, or left half-finished.
- Anything uncertain, with the reason. A guess is labelled as a guess.

### Decisions I made (and the other option)
- "I chose X over Y because Z." One line each, so the owner can overrule them.

### Needs a human decision
- Questions that blocked progress. Empty if none.

### Do this at home
```
git fetch origin
git switch claude/<name>
git diff main...HEAD --stat
<the check commands from the table above>
```
Then: read the diff, and either open or merge the PR (the owner merges, never Claude), or
reply with what to change.

### Safety check
- [ ] No real data (company exports, real names, employee IDs) in the diff
- [ ] No secrets, keys, or `.env` files in the diff
- [ ] Nothing pushed to `main`; no force-push; no deploy
