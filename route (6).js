import { NextResponse } from "next/server";
import { getDb, itemsWithLatestCount } from "../../../lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = getDb();
    const items = await itemsWithLatestCount(db);
    return NextResponse.json({ items });
  } catch (err) {
    return NextResponse.json({ error: String(err.message || err) }, { status: 500 });
  }
}
