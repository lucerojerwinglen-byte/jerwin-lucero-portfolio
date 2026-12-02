# 0027 — Poke becomes Spider-Man; "reading" tracker removed; Services and Links swap

Status: active (amends 0008, 0013, 0023)

## Decision

From Jerwin's picks on 2026-12-02 (a clickable preview, option D "thwip + spider-sense"):

1. **Poke is Spider-Man.** The button reads "Thwip!" with a small dithered web in it; the label says
   "Webs this month" (or "Your webs" when only this browser is counting). A click shoots a web
   (150 ms arc) from the button to a spot on the page. It lands slack, tightens with a damped bounce,
   hangs about three seconds, then dissolves from the far end back to the button through the Bayer
   pattern. Hovering makes the screen edge tingle once (two red strokes above the button and a
   dithered red swell); not on touch, not more than once in 2 s. The number rolls like an odometer.
   Drawn by `src/lib/shell/web-fx.ts` on one full-page canvas, in our own dithered art: no Marvel
   logos, pictures or files.
2. **Red (`--web`) is the one accent**, and only the poke draws it. It is read by the canvas, never
   applied to page chrome.
3. **Counting is unchanged** (ADR 0013): server-only writes, batches of 1-50, 200 per visitor per hour,
   local fallback. Reduced motion: no shot, no tingle; the number just changes.
4. **The "N reading" tracker is removed**: `usePresence`, the sidebar text, its glossary term.
5. **Home**: the "What I can build for you" heading links to /services.
6. **Sidebar**: Services moves into Me, Links into Work (three items each).

## Why

Spider-Man is his interest, and the old confetti was a generic effect. The tracker read as low-traffic
social proof.

## Cost

The canvas redraws every frame while a web or tingle is alive (a few ms; it stops itself when idle).
Supabase Realtime is no longer used by the site; the poke counter still uses Supabase.
