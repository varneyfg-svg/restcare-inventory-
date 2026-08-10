import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

export const dynamic = "force-dynamic";

// Body: { counted_by: "Name", entries: [{ item_id, quantity, note }] }
export async function POST(request) {
  try {
    const body = await request.json();
    const countedBy = (body.counted_by || "").trim();
    const entries = Array.isArray(body.entries) ? body.entries : [];

    if (!countedBy) {
      return NextResponse.json({ error: "Please enter who counted." }, { status: 400 });
    }
    const rows = entries
      .filter((e) => e.quantity !== "" && e.quantity !== null && e.quantity !== undefined)
      .map((e) => ({
        item_id: e.item_id,
        quantity: Number(e.quantity),
        counted_by: countedBy,
        note: (e.note || "").trim() || null,
      }))
      .filter((r) => Number.isFinite(r.quantity) && r.quantity >= 0);

    if (rows.length === 0) {
      return NextResponse.json({ error: "No quantities entered." }, { status: 400 });
    }

    const db = getDb();
    const { error } = await db.from("counts").insert(rows);
    if (error) throw error;

    return NextResponse.json({ saved: rows.length });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
