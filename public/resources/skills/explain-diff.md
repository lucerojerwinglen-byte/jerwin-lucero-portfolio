---
name: explain-diff
description: Walk through the current ticket's diff in plain English before accepting it — what changed, why, and what was rejected.
argument-hint: "(optional) commit, branch or file to explain; default is the current uncommitted + branch changes"
disable-model-invocation: true
---

Explain the diff (`$ARGUMENTS` if given; otherwise uncommitted changes plus this branch's
commits since it left main) to someone who can read code but wouldn't have written it.

For each meaningful change, in plain English:
- **What changed**, with `file:line` links.
- **Why this approach**, tied to the ticket's acceptance check where possible.
- **What was considered and rejected**, and why ("I used X rather than Y because Z").
- **What it could affect** outside the ticket.

Then:
- The automated check that proves it, and whether it was shown failing first.
- Anything you're unsure about or would want a second look at.

Skip unchanged boilerplate and formatting noise. Use a small concrete example (real-looking
values in, value out) for any logic that isn't obvious. End with a 2–4 sentence **Summary**.
