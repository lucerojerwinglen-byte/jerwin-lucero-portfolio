// Poke counter helpers (ADR 0008). Pure, so the rules are testable without a database.

/** Most pokes one request may add; the database function enforces the same cap. */
export const MAX_BATCH = 50;

/** This month as 'YYYY-MM' in Manila time (8 hours ahead of UTC, no daylight saving), matching the SQL. */
export function monthKey(now: Date = new Date()): string {
  const manila = new Date(now.getTime() + 8 * 60 * 60 * 1000);
  return `${manila.getUTCFullYear()}-${String(manila.getUTCMonth() + 1).padStart(2, "0")}`;
}

/** A POST body is a whole number of pokes from 1 to MAX_BATCH; anything else is refused. */
export function parseBatch(body: string): number | null {
  if (!/^\d{1,3}$/.test(body.trim())) return null;
  const n = Number(body.trim());
  return n >= 1 && n <= MAX_BATCH ? n : null;
}
