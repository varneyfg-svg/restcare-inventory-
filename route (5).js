import { NextResponse } from "next/server";
import { getDb, itemsWithLatestCount } from "../../../lib/db";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

// The agentic step (Step 5 of the 5A design).
// Sends the item catalog, four weeks of count history, and caregiver
// notes to Claude, and asks it to weigh trends + notes + urgency and
// return a prioritized reorder draft. This judgment is NOT hardcoded.
export async function POST() {
  try {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("Missing ANTHROPIC_API_KEY environment variable");

    const db = getDb();
    const items = await itemsWithLatestCount(db);

    const since = new Date(Date.now() - 28 * 24 * 60 * 60 * 1000).toISOString();
    const { data: history, error: hErr } = await db
      .from("counts")
      .select("item_id, quantity, note, counted_at")
      .gte("counted_at", since)
      .order("counted_at", { ascending: true });
    if (hErr) throw hErr;

    const catalog = items.map((it) => ({
      id: it.id,
      name: it.name,
      unit: it.unit,
      par_level: it.par_level,
      reorder_threshold: it.reorder_threshold,
      supplier: it.supplier,
      latest_quantity: it.latest_count ? it.latest_count.quantity : null,
      history: history
        .filter((h) => h.item_id === it.id)
        .map((h) => ({ date: h.counted_at.slice(0, 10), qty: h.quantity, note: h.note })),
    }));

    const prompt = `You are helping the owner of a small assisted living home decide what supplies to reorder this week.

Here is the item catalog with par levels, reorder thresholds, the latest count, and up to 4 weeks of count history with caregiver notes:

${JSON.stringify(catalog, null, 2)}

Weigh three things: (1) items at or below their reorder threshold, (2) week-over-week usage trends (an item burning faster than usual may need ordering even if not below threshold yet, and larger quantities), and (3) caregiver notes (e.g. "almost out", "new resident uses more"). Flag anything with unusual usage.

Respond with ONLY valid JSON, no markdown fences, in this exact shape:
{
  "summary": "3-6 sentences: what to order first and why, and any unusual usage you noticed",
  "reorders": [
    { "item_id": 1, "quantity": 4, "priority": "high" }
  ]
}
Priorities must be "high", "medium", or "low". quantity is how many units to order to get back to (or above) par. Only include items that actually need ordering.`;

    const resp = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5",
        max_tokens: 1500,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!resp.ok) {
      const t = await resp.text();
      throw new Error(`Claude API error ${resp.status}: ${t.slice(0, 300)}`);
    }

    const data = await resp.json();
    const text = (data.content || [])
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("\n");

    let parsed;
    try {
      parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
    } catch {
      throw new Error("Claude did not return valid JSON. Raw start: " + text.slice(0, 200));
    }

    // Save the summary so it can be reopened without regenerating (Step 3).
    const { error: sErr } = await db.from("summaries").insert({ content: parsed.summary });
    if (sErr) throw sErr;

    // Replace previous "suggested" rows with Claude's new draft.
    await db.from("reorders").delete().eq("status", "suggested");
    const validIds = new Set(items.map((i) => i.id));
    const rows = (parsed.reorders || [])
      .filter((r) => validIds.has(r.item_id))
      .map((r) => ({
        item_id: r.item_id,
        quantity: Math.max(1, Math.round(Number(r.quantity) || 1)),
        priority: ["high", "medium", "low"].includes(r.priority) ? r.priority : "medium",
        status: "suggested",
      }));
    if (rows.length > 0) {
      const { error: rErr } = await db.from("reorders").insert(rows);
      if (rErr) throw rErr;
    }

    return NextResponse.json({ summary: parsed.summary, created: rows.length });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

// GET returns the most recent saved summary.
export async function GET() {
  try {
    const db = getDb();
    const { data, error } = await db
      .from("summaries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1);
    if (error) throw error;
    return NextResponse.json({ summary: data[0] || null });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
