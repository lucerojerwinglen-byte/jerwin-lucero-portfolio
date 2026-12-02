# 0023 — Sidebar: three labelled groups, no "More"

Status: active (amends 0012)

## Decision

The sidebar lists all nine pages at all times, in three labelled groups, as Jerwin chose on
2026-12-02 (style "A · Labelled" from a clickable preview):

- **Me:** Home, About me, Links
- **Work:** Projects, Experience, Services
- **Toolkit:** Stack, Certifications, Resources

The "More" fold from ADR 0012 is gone, along with its open/close state and styles. Group labels are
small uppercase text (`.nav-label`); rows keep the existing look.

## Why

"More" hid five of nine pages behind a click. Three groups of three keep every page one click away
and still scan quickly. Jerwin rejected four groups as too many.

## Rejected

- Four groups (too many, per Jerwin).
- Playful restyles (Trail with Ottie, Marker, Stickers): previewed 2026-12-02 and rejected; he kept
  the plain labelled look.

## Cost

The sidebar is taller than before. The nav already scrolls (`overflow-y: auto`) on short screens.
