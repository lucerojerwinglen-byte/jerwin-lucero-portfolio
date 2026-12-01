import { createClient } from "@supabase/supabase-js";

// Server-only Supabase client (ADR 0013). The secret key ("sb_secret_...") can do what the public
// key cannot, such as adding pokes, so it must never reach a browser: no NEXT_PUBLIC_ prefix, and
// import this file only from route handlers. Unset, Poke writes answer 503 and the button counts locally.
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secretKey = process.env.SUPABASE_SECRET_KEY;

export const supabaseServer =
  url && secretKey ? createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
