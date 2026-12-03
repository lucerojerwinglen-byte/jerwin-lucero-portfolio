/** The Dither studio's maths (ADR 0026): the same ordered 4x4 Bayer step as the rest of the shell. */
export const BAYER = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
];

/** The pixel sizes on offer, as a row of numbered choices. */
export const PIXEL_SIZES = [2, 3, 4, 6, 8];

/** Below this darkness a cell is paper. Without it, a "white" photo background (a few percent grey)
 *  still crossed the lowest Bayer step and left stray dots. */
const PAPER_FLOOR = 0.07;

/** Whether the cell at (x, y) with this darkness (0 white to 1 black) is inked. */
export function inkAt(dark: number, x: number, y: number): boolean {
  return dark > PAPER_FLOOR && dark > (BAYER[y % 4][x % 4] + 0.5) / 16;
}
