import { NextResponse } from "next/server";
import { getDb, itemsWithLatestCount } from "../../../lib/db";

export const dynamic = "force-dynamic";

// Scheduled piece (Steps 3 and 8 of the 5A design).
// Vercel Cron calls this every Sunday 8 PM Central (see vercel.json).
// It compares the latest counts to reorder thresholds, saves a
// low-stock alert to the database, and warns if no count was
// submitted in the last 7 days.
// You can also test it on demand:
//   curl -H "Authorization: Bearer YOUR_CRON_SECRET" https://your-app.vercel.app/api/cron
export async function GET(request) {
  try {
    const secret = process.env.CRON_SECRET;
    const auth = request.headers.get("authorization");
    if (!secret || auth !== `Bearer ${secret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const db = getDb();
    const items = await itemsWithLatestCount(db);

    const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const hasRecentCount = items.some(
      (it) => it.latest_count && new Date(it.latest_count.counted_at).getTime() > weekAgo
    );

    const alerts = [];

    if (!hasRecentCount) {
      // Step 8: no count by Sunday 8 PM -> notify the owner.
      alerts.push({
        kind: "missing_count",
        content: "No inventory count was submitted this week. Please have the on-shift caregiver complete the weekly count.",
      });
    } else {
      // Step 3: flag items at or below their reorder threshold.
      const low = items.filter(
        (it) => it.latest_count && it.latest_count.quantity <= it.reorder_threshold
      );
      if (low.length > 0) {
        const list = low
          .map((it) => `${it.name}: ${it.latest_count.quantity} left (threshold ${it.reorder_threshold})`)
          .join("; ");
        alerts.push({
          kind: "low_stock",
          content: `Weekly check: ${low.length} item(s) at or below reorder threshold — ${list}`,
        });
      } else {
        alerts.push({
          kind: "all_clear",
          content: "Weekly check: all items are above their reorder thresholds.",
        });
      }
    }

    const { error } = await db.from("alerts").insert(alerts);
    if (error) throw error;

    return NextResponse.json({ ran_at: new Date().toISOString(), alerts });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
