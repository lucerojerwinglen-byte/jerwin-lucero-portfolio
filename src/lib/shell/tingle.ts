// The five wavy squiggles that tingle above the Thwip! button (ADR 0040). Plain numbers, no canvas,
// so they can be tested. `Poke.tsx` draws them as SVG.

/** Directions (degrees, 0 = right, -90 = up) of the five tingle squiggles above the button. */
export const TINGLE = [-155, -122, -90, -58, -25] as const;

/** One tingle squiggle: a short wavy stroke fanned out from the button's centre, as an SVG path. */
export function tingleD(deg: number): string {
  const r = (deg * Math.PI) / 180;
  const dx = Math.cos(r);
  const dy = Math.sin(r);
  let d = "";
  for (let i = 0; i <= 8; i++) {
    const along = 48 + i * (22 / 8);
    const wave = Math.sin(i * 1.5) * 3.2;
    d += `${i ? "L" : "M"}${(dx * along - dy * wave).toFixed(1)} ${(dy * along + dx * wave).toFixed(1)}`;
  }
  return d;
}
