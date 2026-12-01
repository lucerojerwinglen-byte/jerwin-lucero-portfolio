/**
 * How long a job has run, counted from its start month to today, both months included, the way
 * LinkedIn counts: Aug 2025 → Nov 2026 is 16 months, "1 yr 4 mo". Round 3 (ADR 0015): the
 * homepage computes it so nobody has to keep it up to date.
 */
export function tenure(start: string, now: Date = new Date()): string {
  const [y, m] = start.split("-").map(Number);
  const months = now.getUTCFullYear() * 12 + now.getUTCMonth() - (y * 12 + (m - 1)) + 1;
  const yr = Math.floor(months / 12);
  const mo = months % 12;
  return [yr && `${yr} yr`, mo && `${mo} mo`].filter(Boolean).join(" ") || "1 mo";
}
