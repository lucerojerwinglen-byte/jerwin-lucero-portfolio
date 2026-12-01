---
name: kickoff-new
description: Start a brand-new project the senior-loop way — grill the idea with docs, no code, then stop for review.
argument-hint: "What you want to build, who it's for, fixed constraints, what you do NOT want"
disable-model-invocation: true
---

Read `docs/agents/senior-loop.md` before responding (if the repo has none yet, suggest
`/brain-init` first, then continue). We follow that loop for this whole project.

What the owner wants to build, with any constraints:

$ARGUMENTS

If that's missing the basics, ask for them first: what it is and who it's for; fixed
constraints (data source, platform, deadline, non-negotiables); what already exists; what
he explicitly does NOT want.

Then start `/grill-with-docs`. Interrogate properly: assume the description is incomplete
and edge cases haven't been thought about; twenty questions now beats a rewrite in two
weeks. Check the Lessons section of `<your-vault>/index.md` for anything that applies
to this stack and bring it up where relevant. Ask one question at a time, with a
recommended answer and a concrete example for any technical trade-off.

Write no implementation code in this session.

When grilling is done, tell him:
1. The three decisions you are least confident about, and why.
2. What test setup this stack needs, if it has none.

Then stop for review. Remind him the next steps are `/to-spec` and then `/to-tickets`
**in this same window, without clearing** (ask that every ticket state its acceptance
check as an exact command plus a one-line note on what existing behaviour it could disturb).
