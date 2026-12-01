---
name: backup
description: Back up the vault (<your-vault>) plus the global Claude Code setup to its private GitHub repo.
argument-hint: "(optional) what changed, for the commit message"
disable-model-invocation: true
---

Typing `/backup` is the owner's permission to commit and push **the vault repo only**
(`<your-vault>`, private, branch `main`). Never commit or push any other repo here.

1. Run `bash <your-vault>/claude-config/sync.sh` (copies `~/.claude/CLAUDE.md`,
   `settings.json`, the owner's own skills and per-project memory into `claude-config/`).
2. `git -C <your-vault> add -A`, then `git status --short`.
   - Nothing changed → say "Already backed up, nothing new." and stop.
   - Look over the file list for anything that must not be there (real data exports,
     secrets, `.env`). If something looks wrong, stop and ask.
3. Commit with a message that says what changed (use `$ARGUMENTS` if given; otherwise
   summarise from the file list, e.g. "2 new lessons, playbook update"):

   ```
   chore: back up vault (<what changed>)

   Co-Authored-By: Claude <model> <noreply@anthropic.com>
   Co-Authored-By: Your Name <you@example.com>
   ```
4. `git push`. If the push fails (offline, auth), say so plainly; the commit is still saved
   locally and the next `/backup` will push it.
5. Report in 2–3 lines: commit hash, what was included, pushed or not.
