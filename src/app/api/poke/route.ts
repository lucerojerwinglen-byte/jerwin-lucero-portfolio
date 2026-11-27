import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { monthKey, parseBatch } from "@/lib/shell/poke";

// The site-wide Poke count (ADR 0008). Backed by the `pokes` table and the `add_pokes`
// function in supabase/migrations/20261127_pokes.sql. Unconfigured, GET answers { count: null };
// a database error answers 503. Either way the button falls back to the visitor's own pokes.
export const dynamic = "force-dynamic";

const unavailable = () => NextResponse.json({ error: "Poke counter is not set up" }, { status: 503 });

/** This month's total, or `{ count: null }` when the counter isn't set up (a normal state,
 *  not an error, so it doesn't put a red line in every visitor's console). */
export async function GET() {
  if (!supabase) return NextResponse.json({ count: null }, { headers: { "Cache-Control": "no-store" } });
  const { data, error } = await supabase.from("pokes").select("count").eq("month", monthKey()).maybeSingle();
  if (error) {
    console.error("[poke] read failed:", error.message);
    return unavailable();
  }
  return NextResponse.json({ count: Number(data?.count ?? 0) }, { headers: { "Cache-Control": "no-store" } });
}

/** Add a batch of 1-50 pokes (the body is the number); answers with the new total. */
export async function POST(request: Request) {
  if (!supabase) return unavailable();
  const n = parseBatch(await request.text());
  if (n === null) return NextResponse.json({ error: "Send a number from 1 to 50" }, { status: 400 });
  const { data, error } = await supabase.rpc("add_pokes", { n });
  if (error) {
    console.error("[poke] write failed:", error.message);
    return unavailable();
  }
  return NextResponse.json({ count: Number(data) }, { headers: { "Cache-Control": "no-store" } });
}
