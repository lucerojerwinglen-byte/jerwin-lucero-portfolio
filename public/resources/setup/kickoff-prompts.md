# Kickoff prompts

Your cheat sheet: what to type, when. Most prompts are now **commands** (skills in
`~/.claude/skills/`, backed up in `claude-config/skills/`). They cost 0 tokens until typed,
and the full prompt text lives inside each skill, so edit the skill to change a prompt.

`senior-loop.md` (next to this file) is the master working agreement that `/brain-init`
copies into each repo. Edit it **here**, then `/brain-init refresh` in a repo to bring it in.

How memory works behind these: `~/.claude/CLAUDE.md` (about you, every session) · each
repo's `CONTEXT.md` + `docs/adr/README.md` · project auto-memory · `wiki/lessons/` in this
vault. Claude saves to the right one as you work and tells you in one line.

---

## The commands at a glance

| When | Type |
|---|---|
| New repo, or an old one with no brain | `/brain-init` |
| Once per repo, before pushing anything else | `/git-audit` |
| Starting a brand-new project | `/kickoff-new <what, who for, constraints, what you don't want>` |
| New work in an existing project | `/kickoff-existing <the change>` |
| After grilling (same window, don't clear) | `/to-spec` → `/to-tickets` |
| Starting a session on existing work | "Follow the session start protocol in docs/agents/senior-loop.md. Do not start implementing." |
| Building a ticket | `/implement <ticket>` |
| Something didn't land | `/wait-what` |
| Before accepting a ticket | `/explain-diff` |
| A bug survives two attempts | `/diagnosing-bugs` |
| After the ticket passes | `/code-review` |
| Before `/clear` | `/before-clear` |
| End of a feature or the day | `/wrap-up` |
| Just back up the vault | `/backup` |

---

## 1. New project

Plan mode on.

```
/kickoff-new <one or two sentences: what it is and who it's for. Fixed constraints:
data source, platform, deadline. What already exists. What I explicitly do NOT want.>
```

It grills you (no code), names its three least-confident decisions and the test setup
needed, then stops. Then, **in the same window, without clearing**: `/to-spec`, review, then
`/to-tickets` (every ticket states its acceptance check as an exact command, plus what
existing behaviour it could disturb). Now you can `/clear`; the tickets are the state.

## 2. Existing project

Plan mode on.

```
/kickoff-existing <one or two sentences: what I want to add or change>
```

It orients without changing anything (structure, key files, tests, docs that no longer match
the code, fragile spots), then grills the change against what's already there, focused on
what it could break. Then `/to-spec` and `/to-tickets` in the same window.

## 3. Per-ticket git rhythm

Before starting a ticket:
```
git checkout main
git pull
git checkout -b ticket-<n>-<short-slug>
```

`/implement <n>` → `/explain-diff` → `/code-review`. Then, once you've read the review and
the diff (Claude proposes the message with both Co-Authored-By trailers; you run it):
```
git add -A
git commit -m "<type>: <what changed> (#<n>)"
git push -u origin ticket-<n>-<short-slug>
```

Open the PR with `Closes #<n>` in the body, read the diff there, merge. Then:
```
git checkout main
git pull
```

`/before-clear`, `/clear`, next ticket.

**When a ticket goes wrong:**
```
git checkout main
git branch -D ticket-<n>-<short-slug>
```
Nothing to untangle. That's the whole reason for branching per ticket.

## 4. End of a feature (or the day)

```
/wrap-up
```

Checks nothing is only in the conversation (saves what's missing to the right place),
refreshes the repo's ADR index and this vault's project page (and flags a `senior-loop.md`
that's fallen behind the master), then backs up this vault. For small daily work, `/backup`
alone is fine.
