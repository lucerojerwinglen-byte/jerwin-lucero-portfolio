---
name: brain-init
description: Set up or refresh a repo's "project brain" (CLAUDE.md, CONTEXT.md glossary, docs/adr index, docs/agents working agreement) and its project page in the owner's vault. Use when the user runs /brain-init, starts a new project, or asks to set up / refresh / sync the brain or second brain for a repo.
---

# /brain-init

Gives a repo the files every session reads first, so Claude orients from short index files
instead of crawling the codebase, and records the project in the vault
(`<your-vault>`). Templates live next to this file in `templates/`.

Modes: `/brain-init` (set up whatever is missing) and `/brain-init refresh` (re-check an
existing brain: missing index lines, stale vault page). Both are safe to re-run.

## Hard rules

- **Never overwrite an existing file.** Existing files are only *read*; the one allowed
  edit is appending missing lines to an existing `docs/adr/README.md`.
- If the repo already has its own conventions (e.g. a richer `senior-loop.md`, an
  `AGENTS.md`, a different issue tracker), keep them and skip the template.
- No commits or pushes. Propose the branch name and commit message; the user runs git
  (global rule). Never put real data or secrets into any generated file.
- Fill templates from what the repo actually says (README, package.json, existing docs,
  `git log`). Unknown → leave a short `TODO:` line, never invent facts.

## Steps

### 1. Inspect (read-only)

Gather, in one pass:
- Repo root, `git status --short` (dirty tree → stop and ask, per senior-loop), current
  branch, `git remote -v`, short HEAD.
- Which exist: `CLAUDE.md`, `AGENTS.md`, `CONTEXT.md`, `docs/context/`, `docs/adr/*.md`,
  `docs/adr/README.md`, `docs/agents/{senior-loop,domain,issue-tracker,triage-labels}.md`,
  `.gitignore`.
- Stack + commands: `package.json` scripts / `pyproject.toml` / `README` — just enough
  for the `## Commands` section (dev, test, build, lint).
- Size of `CONTEXT.md` and number of ADRs.
- Vault: does `<your-vault>/wiki/entities/<slug>.md` exist with this `repo:` path?

### 2. Show the plan, then wait

Show a table and wait for the user's go:

| File | Action |
|---|---|
| `CLAUDE.md` | create / exists — skip |
| … | … |
| vault project page | create / update timeline |

Include the proposed branch (`chore-brain-init`) if the repo uses git, and flag anything
odd (e.g. ADRs without an index, `CONTEXT.md` over ~15 KB, no `.gitignore`, no tests).

### 3. Create what's missing

- `CLAUDE.md` ← `templates/CLAUDE.template.md` (named so it is not itself loaded as instructions). If an `AGENTS.md` exists, add a line pointing to it.
  `{{ISSUES_LINE}}`: with a GitHub remote → "Issues live in GitHub Issues (`gh` CLI) — see
  `docs/agents/issue-tracker.md`; labels in `docs/agents/triage-labels.md`."; without one →
  "Issues aren't set up yet — see `docs/agents/issue-tracker.md`."
- `CONTEXT.md` ← `templates/CONTEXT.md`: project paragraph from the README; seed `Language`
  only with terms the repo clearly uses (domain words in README, type names, UI labels).
  A handful of real terms beats a long guessed list.
- `docs/agents/senior-loop.md` ← copy of the **master** `<your-vault>/playbook/senior-loop.md`
  (the single source of truth; there is no copy in `templates/`). If the master is missing,
  stop and tell the user rather than writing one from memory.
- Other `docs/agents/*` ← `templates/agents/*`. In `issue-tracker.md`, keep GitHub Issues only
  if the repo has a GitHub remote; otherwise write a short note that issues aren't set up yet.
- GitHub remote → check `gh label list` for the five triage labels (`needs-triage`,
  `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`). Offer to create the missing
  ones (`gh label create <name>`); this changes GitHub, so ask first.
- `docs/adr/README.md` ← `templates/adr-README.md`:
  - ADRs exist → read each one and write one line: `- [NNNN](file) — gist (≤15 words) —
    status`. Status from the ADR text (`Superseded by`, `Supersedes`, `Status:` lines);
    default `active`. Group under `##` headings by area when there are more than ~10.
  - No ADRs → keep the header only, with `_No decisions recorded yet._`
- Do **not** create a first ADR or invent decisions.
- If `CONTEXT.md` is over ~15 KB with several separate `##` areas, **suggest** splitting it
  into `docs/context/<area>.md` as a separate follow-up; don't do it here.
- If the repo has a JS test runner, **suggest** (don't add) a docs test like
  another repo's `docs/adr/index.test.ts` that fails when an ADR is missing from the
  index.

### 4. Vault project page

Following `<your-vault>/CLAUDE.md` ("Linked live projects"):
- New → `wiki/entities/<slug>.md` from `templates/vault-project-page.md` (forward-slash
  `repo:` path, `last_synced_commit` = short HEAD), sourced from the repo's docs and
  `git log`, not a full code read.
- Exists → add a dated `## Timeline` bullet summarising `git log <last_synced>..HEAD`, bump
  `last_synced_commit` and `updated`.
- Update the page's line in `index.md` (Entities), the tracked-projects list in the vault's
  `CLAUDE.md`, and append a `log.md` entry (`## [YYYY-MM-DD] ingest | <project> brain-init`).
- If the sync surfaces a lesson that would help other projects, save it per the vault's
  "Lesson" operation.

### 5. Refresh mode (`/brain-init refresh`)

Skip creation. Check and fix only:
- ADR files missing from `docs/adr/README.md` → append their lines; statuses that changed
  (a newer ADR supersedes an older one) → update.
- Glossary map links in `CONTEXT.md` that point at missing files → report.
- `docs/agents/senior-loop.md` vs the master in `<your-vault>/playbook/` (ignore line
  endings) → if they differ, show the differences in plain words and ask. Repos may carry
  their own extra rules (e.g. another repo's test-isolation note): offer to bring in the
  master's changes while **keeping** repo-only additions, never a blind overwrite.
- Vault page → timeline sync as in step 4.

### 6. Report

- Progress table: `Step | Status`.
- What was created / skipped, with paths.
- Proposed commands, not run:
  - repo: `git checkout -b chore-brain-init`, commit `chore: add project brain (CLAUDE.md, CONTEXT.md, ADR index, agent docs)`
    with both Co-Authored-By trailers (Claude's + the owner's);
  - vault: "run `/backup` to commit and push it".
- First-time setup of an existing repo: suggest running `/git-audit` once.
- End with a 2–4 sentence **Summary**.
