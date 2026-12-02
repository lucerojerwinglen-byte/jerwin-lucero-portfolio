# 0025 — Links: every tile is dithered art

Status: active (amends 0008; reverses the real-logo tiles of 0021)

## Decision

/links shows two-column cards. No generic app icons and no colour logos. Each tile is a
dithered picture, drawn by `scripts/make-art.mjs` with the site's 4×4 Bayer step:

- GitHub, Facebook, Instagram and X: the real brand shapes (from `simple-icons`), dithered.
- Email and résumé: small pictures drawn for the site.
- Live apps and Code: the project's dithered cover.

Pictures are black on clear (`.art`) and flipped by CSS in dark mode; covers follow the existing
light-on-dark rule.

## Why

Jerwin asked on 2026-12-02 to avoid general icons and use dithered graphics as much as possible,
and approved the preview.

## Cost

The soft dither makes small brand marks less crisp than the real logos. Redraw with a larger tile
or a different block size if that bothers anyone.
