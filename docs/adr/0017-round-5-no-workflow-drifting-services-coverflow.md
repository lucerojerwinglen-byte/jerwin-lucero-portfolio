# 0017 — Round 5: the workflow section goes; services drift, projects coverflow, socials spotlight

**Status:** active (built 2026-12-01 on branch `round-3-homepage`) · **Date:** 2026-12-01 · amends 0016 and 0015 · decided by Jerwin from a private clickable preview (https://claude.ai/artifact/ShffS5XGNAwpHfXeaMVUYa)

## Context

Jerwin's notes on the round-4 build: he wanted motion on the social buttons under his photo, did
not like clicking arrows to see the other services, wanted the project carousel without arrows and
better overall, and wanted "How I build with Claude Code" off the site.

He asked whether hover-expanding social icons work on phones. They don't: a phone has no hover, so
the first tap would open the link instead of expanding. So every option behaves the same on touch
(compact icons, a quick press-bounce on tap); only the desktop hover differs.

## Decision

- **"How I build with Claude Code" is removed** (section, its content in home.ts, its styles). Built.
  The Matt Pocock credit went with it.
- **Socials (hero and footer): C "Spotlight".** On hover the other buttons dim to 35% and the pointed
  one grows a little (1.15); its name still shows. On touch: a press-bounce (0.88) on tap.
- **Services: C "Slow drift", plus swipe.** The pixel cards drift slowly by themselves in an endless
  row, stop under the pointer (and on touch, focus or drag), and can be swiped or dragged either
  way; no arrows. Each card's pixel graphic plays a short motion on hover (phone swipe, browser
  typing, cells into app tiles, bars growing, sparkle pulse, playhead, a team wave). Still under
  Reduce motion; paused while off screen.
- **Projects: C "Coverflow".** Drag or swipe; side cards tilt back in 3D (`rotateY`) and fade; a side
  card or a dot brings its project forward. The arrows go; the dots stay.

Rejected in the preview: socials "expand to a pill" and "wave lift"; services as a bento of all
seven, an accordion, or a swipe row without drift; projects as an app-dock switcher or a fanned hand.

## Consequences

- This is the one place the homepage moves on its own again (the drift). It stops for the visitor
  and under Reduce motion, which keeps the round-3 lesson ("too many elements moving") in check.
- Checked by `src/lib/shell/round-5.test.ts` (written first, failed, then built). Round 4's
  "arrows, snap, moves only when asked" checks were retired from `round-4.test.ts`; its
  "every service has a drawing" check stays.
- How it is built: the services row is a native sideways scroller (no scroll-snap, which would
  fight the drift) holding the list twice; the scroll position jumps back one copy's width to loop.
  The copy is `aria-hidden` + `inert`, so screen readers hear seven services, not fourteen;
  because inert also ignores the pointer, the card under the pointer is found from card positions.
  The drawings play at 12 frames a second only while pointed at.
- Spotlight dimming applies only where a real pointer hovers (`@media (hover: hover)`), so a tap
  on a phone does not leave the row dimmed.
- A drag across the coverflow that ends over a link does not open it.
- An old case-study `.carousel` rule (`align-items: flex-start`) pulled the dots left; the
  homepage nav is centred with its own rule.
