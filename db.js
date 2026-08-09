import { createClient } from "@supabase/supabase-js";

// Server-side Supabase client. Uses the service role key, so it must
// ONLY ever be imported from API routes (never from client components).
export function getDb() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    throw new Error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable");
  }
  return createClient(url, key, { auth: { persistSession: false } });
}

// Returns every item with its most recent count attached (or null).
export async function itemsWithLatestCount(db) {
  const { data: items, error: e1 } = await db.from("items").select("*").order("category").order("name");
  if (e1) throw e1;
  const { data: counts, error: e2 } = await db
    .from("counts")
    .select("*")
    .order("counted_at", { ascending: false });
  if (e2) throw e2;

  const latest = {};
  for (const c of counts) {
    if (!(c.item_id in latest)) latest[c.item_id] = c;
  }
  return items.map((it) => ({ ...it, latest_count: latest[it.id] || null }));
}
