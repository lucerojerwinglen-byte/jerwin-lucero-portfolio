/**
 * The Thwip counter's cells: one per digit, plus the commas, e.g. 1060 → ["1", ",", "0", "6", "0"].
 * Each digit cell is its own reel in `Poke.tsx`, so only the digits that change roll.
 */
export function odometerCells(value: number): string[] {
  return [...Math.max(0, Math.floor(value)).toLocaleString("en-US")];
}
