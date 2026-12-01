---
name: one-sitting
description: Build one whole feature or enhancement in a single session, under the senior-loop rules, with a plan checkpoint, a size check, and local commits per step.
argument-hint: "<feature description, or issue number>"
disable-model-invocation: true
---

Typing `/one-sitting` is the owner's permission to **commit on the feature branch, push that
branch (no force), and open the PR**. Merging needs his say-so, and deploying is never
covered by this skill. The repo's `senior-loop.md` (Version control, allowed/ask/never
lists) still applies in full; this skill only changes the *size* of the unit of work from "one
small ticket" to "one coherent feature". The feature is still exactly one ticket on the
issue tracker (create it first if it does not exist).

Feature: $ARGUMENTS

## 1. Orient (no code yet)

Do the senior-loop session start: read `CONTEXT.md`, the ADR index, and only the
glossary/ADRs for the area touched. Then post, in plain language:

- what the feature is, in your own words
- the files you expect to touch
- acceptance criteria, one automated check each
- what is explicitly **out of scope**

## 2. Size check (stop here if any answer is yes)

- Does it change the database schema or add a migration?
- Does it touch auth, login, the team roster, or anything shared by several apps?
- Does it touch more than ~8 files, or would the diff be too long to read carefully
  in one pass?
- Is there a design decision nobody has made yet?

Any yes: do **not** continue in one sitting. Propose a split into tickets (or an ADR first)
and wait. Say which question tripped.

## 3. Wait for approval of the plan

Do not write code until the owner says go. Unanswered questions are asked now, not mid-build.

## 4. Build in steps

- Branch `ticket-<n>-<slug>` from an up-to-date `main`; clean tree first or stop.
- Work in small steps. Each step: write the check, **show it failing**, make it pass,
  run the whole suite, then make one local commit `<type>: <what changed> (#<n>)`.
- Tests that pass first time get broken on purpose (change the code, see red, revert).
- Stay in scope. Anything else you notice goes in a "suggestions" list, not the diff.
- Two failed fixes on one bug: stop and diagnose, no third patch.
- Never weaken, skip, or fabricate a test. Paste real output.

## 5. Wrap-up

1. Run the full checks and `/code-review` on the branch diff; fix real findings.
2. Explain the diff in plain English: what changed, why, what you rejected and why.
3. Name trade-offs, anything left unautomated (with a short manual checklist), and any
   decision that deserves an ADR or a vault lesson.
4. Push the branch (`git push -u origin <branch>`, never force) and open the PR with
   `Closes #<n>` and the plain-English summary as the body. **Stop.** the owner reviews and
   merges. Never merge and never deploy; production and demo are separate and need his
   explicit go-ahead.

## Stop and hand back at any time if

- the diff outgrows what can be read carefully (switch to tickets)
- the feature turns out to need a schema or shared-code change you did not plan for
- a step cannot be proven by a check you can run
