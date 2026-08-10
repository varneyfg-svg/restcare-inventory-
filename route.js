import { NextResponse } from "next/server";
import { getDb } from "../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const { data, error } = await db
      .from("reorders")
      .select("*, items(name, unit, supplier)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return NextResponse.json({ reorders: data });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}

// Body: { id, action: "ordered" | "received", quantity? }
export async function PATCH(request) {
  try {
    const { id, action, quantity } = await request.json();
    const db = getDb();
    const update = {};
    if (action === "ordered") {
      update.status = "ordered";
      update.ordered_at = new Date().toISOString();
      if (quantity) update.quantity = Math.max(1, Math.round(Number(quantity)));
    } else if (action === "received") {
      update.status = "received";
      update.received_at = new Date().toISOString();
    } else {
      return NextResponse.json({ error: "Unknown action" }, { status: 400 });
    }
    const { error } = await db.from("reorders").update(update).eq("id", id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
