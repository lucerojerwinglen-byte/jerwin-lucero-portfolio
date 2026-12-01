---
name: git-audit
description: One-time git hygiene audit of a repo — committed data or secrets in history, .gitignore gaps, wrongly tracked files. Read-only.
disable-model-invocation: true
---

Audit this repo's git hygiene and report. **Change nothing.**

1. **Has any data file, export, `.env` or credential ever been committed?** Check full
   history, not just the current tree, e.g.:
   `git log --all --oneline -- "*.xlsx" "*.xls" "*.csv" "*.env" ".env*" "*.pem" "*.key"`
   and `git log --all -p -S "<likely secret prefixes>"` where relevant (`sk-`, `ghp_`,
   `AKIA`, `password=`). Never print a secret's value in the report; name the file and
   commit only.
2. **Is `.gitignore` missing anything** it should cover for this stack (dependencies,
   build output, local env files, data folders, OS/editor files)?
3. **What is untracked that should be tracked**, or tracked that shouldn't be?

Report as three short sections with exact commands for any fix, but run none of them.
**If anything sensitive is in history, stop and tell the owner first**: rotating a leaked key
matters more than removing the file, and history rewrites need his explicit go.
