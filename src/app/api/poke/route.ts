import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { supabaseServer } from "@/lib/supabase-server";
import { monthKey, parseBatch } from "@/lib/shell/poke";
import { clientIp, visitorId } from "@/lib/shell/poke-visitor";

// The site-wide Poke count (ADR 0008, limit ADR 0013). Reads use the public key; writes use the
// server's secret key, because the database only lets the server add pokes, at most 200 per
// visitor per hour (supabase/migrations/20261128_poke_limit.sql). Unconfigured, GET answers
// { count: null }; a database error answers 503. Either way the button falls back to local pokes.
export const dynamic = "force-dynamic";

const noStore = { "Cache-Control": "no-store" };
const unavailable = () => NextResponse.json({ error: "Poke counter is not set up" }, { status: 503 });

/** This month's total, or `{ count: null }` when the counter isn't set up (a normal state,
 *  not an error, so it doesn't put a red line in every visitor's console). */
export async function GET() {
  if (!supabase) return NextResponse.json({ count: null }, { headers: noStore });
  const { data, error } = await supabase.from("pokes").select("count").eq("month", monthKey()).maybeSingle();
  if (error) {
    console.error("[poke] read failed:", error.message);
    return unavailable();
  }
  return NextResponse.json({ count: Number(data?.count ?? 0) }, { headers: noStore });
}

/** Add a batch of 1-50 pokes (the body is the number). Answers with the new total; 429 (with the
 *  total) when the visitor's hourly limit cut the batch short. */
export async function POST(request: Request) {
  if (!supabaseServer) return unavailable();
  const n = parseBatch(await request.text());
  if (n === null) return NextResponse.json({ error: "Send a number from 1 to 50" }, { status: 400 });
  const visitor = visitorId(clientIp(request.headers));
  const { data, error } = await supabaseServer.rpc("add_pokes", { n, visitor });
  if (error) {
    console.error("[poke] write failed:", error.message);
    return unavailable();
  }
  const { total, added } = data as { total: number; added: number };
  if (added < n) return NextResponse.json({ count: Number(total), added }, { status: 429, headers: noStore });
  return NextResponse.json({ count: Number(total) }, { headers: noStore });
}
