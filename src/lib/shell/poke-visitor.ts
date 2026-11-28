import { createHash } from "node:crypto";

// Who is poking, for the hourly limit (ADR 0013). Server-only: it uses node:crypto.

/** The visitor's IP as Vercel passes it on: the first x-forwarded-for entry, else x-real-ip. */
export function clientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return forwarded || headers.get("x-real-ip")?.trim() || "unknown";
}

/** The current Manila hour as 'YYYY-MM-DDTHH', matching the SQL. */
export function hourKey(now: Date = new Date()): string {
  return new Date(now.getTime() + 8 * 60 * 60 * 1000).toISOString().slice(0, 13);
}

/** A SHA-256 hash of the IP and the hour: the same within an hour, new the next, and the IP itself
 *  is never stored. Not secret-salted, so whoever can read the table could test guesses; only the
 *  site owner can, and rows are deleted after about two hours. */
export function visitorId(ip: string, now: Date = new Date()): string {
  return createHash("sha256").update(`${hourKey(now)}|${ip}`).digest("hex");
}
