# 0020 — The blog is removed

**Status:** active (built 2026-12-01 on branch `round-3-homepage`) · **Date:** 2026-12-01 · supersedes the blog parts of 0012, 0014 and 0015 · decided by Jerwin

## Context

The blog held two draft stubs and no finished post; the homepage Blog section stayed hidden for
that reason (ADR 0015), and the planned first post was never written. Jerwin decided to take
the blog off his portfolio.

## Decision

- Removed: /blog, /blog/[slug], both posts (src/content/blog), the post loader (src/lib/blog.ts),
  the sidebar link, the homepage Blog section, the blog entries in the sitemap and llms.txt, and
  their styles. The posts stay in git history.
- Old /blog and /blog/... links **redirect to the homepage with a temporary (307) redirect**, like
  /resume (ADR 0011): browsers remember a permanent one forever, which would block /blog from
  ever coming back.

## Consequences

- The sidebar's main group is Home, Projects, About me, Services.
- `gray-matter` and `next-mdx-remote` are no longer used by any code; removing them from
  package.json is left as a separate change.
- Checked by `src/lib/shell/blog-removed.test.ts`; tests that only covered the blog were removed
  with it, and mixed tests lost only their blog checks.
