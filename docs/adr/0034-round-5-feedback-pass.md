# 0034 — Round 5 design pass: keep the bio, Glide & snap, simpler case study and resources

Status: active (amends 0031, 0015)

## Decision

- **Bio (final, checked against bryllim.com):** every highlighted phrase is a light pill with a small icon (`</>` for the role, no typing); the three AI logos are overlapping, tilted rounded tiles, calm on hover.
- **Services (home):** the wheel rolodex is replaced by Glide & snap: a native scroll-snap box
  (`scroll-snap-type: y mandatory`), faces lean by scroll position, count, hint and arrows sit on top.
  No wheel hijack, so the page scrolls on at both ends. The sound plays from the one place that sees the
  front face change. Each service picture loops (stepped, pixel-crisp) on hover, on the home scroller and
  on the /services cards (design of the cards unchanged).
- **/stack:** keeps our isometric plates exactly (he declined copying bryllim.com's chip list, then a rail+chips panel, then asked only to improve what exists). The side panel is wider (240px): idle it lists the six layers (number, name, line, tool count; click to open); with a layer open it shows "Layer 03 of 06 · 8 tools", the blurb and a logo + name list, with the pointed tile highlighted. Plate labels show their tool count.
- **Case study:** screenshots first, one meta line, three short rows (Problem, Built, Proof), tags,
  buttons. Copy reworded; no note paragraph.
- **/resources:** the two guides (and their CSS and data) are removed; tools strip and channels remain.

## Why

Jerwin rejected the previewed alternatives and asked for improvements to what exists, a native feel for
the scroller, and a simpler resources page. Removing the guides also removes an animation that cost
about 450 ms of main-thread time at idle.

## Cost

CPT Tools still has no screenshots: its app only holds real colleagues' data, so safe images need a
synthetic-data copy first.
