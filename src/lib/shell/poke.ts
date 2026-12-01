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

/** What the server said about a batch: added (`ok`), cut short by the hourly limit, lost, or
 *  `unavailable` (503: the counter can't take writes, e.g. no secret key), carrying this
 *  browser's saved local count. */
export type BatchResult =
  | { kind: "ok" | "limited"; count: number }
  | { kind: "failed" }
  | { kind: "unavailable"; local: number };

/** The number to show once a batch of `sent` pokes settles, with `pending` clicked meanwhile.
 *  ok / limited: the server's total (which leaves out any refused pokes) plus `pending`.
 *  failed: the screen had already counted the batch, so it comes back off.
 *  unavailable: the button becomes the visitor's own count, keeping this batch and `pending`. */
export function shownAfterBatch(a: { shown: number; sent: number; pending: number; result: BatchResult }): number {
  switch (a.result.kind) {
    case "failed":
      return a.shown - a.sent;
    case "unavailable":
      return a.result.local + a.sent + a.pending;
    default:
      return a.result.count + a.pending;
  }
}
