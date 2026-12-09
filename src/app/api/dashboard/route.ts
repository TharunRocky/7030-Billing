import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { requireApiRole } from "@/lib/server-auth";
export async function GET() {
  const auth = await requireApiRole("admin"); if (auth) return auth;
  try {
    const db = await getDb();
    const now = new Date();
    const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
    const start = new Date(`${today}T00:00:00.000+05:30`), end = new Date(`${today}T23:59:59.999+05:30`);
    const bills = await db.collection("bills").find({ createdAt: { $gte: start.toISOString(), $lte: end.toISOString() } }).sort({ createdAt: -1 }).limit(6).toArray();
    const totals = await db.collection("bills").aggregate([{ $match: { createdAt: { $gte: start.toISOString(), $lte: end.toISOString() } } }, { $group: { _id: null, totalSales: { $sum: "$total" }, billCount: { $sum: 1 } } }]).toArray();
    const trending = await db.collection("bills").aggregate([{ $unwind: "$items" }, { $group: { _id: "$items.name", quantity: { $sum: "$items.quantity" } } }, { $sort: { quantity: -1 } }, { $limit: 5 }]).toArray();
    return NextResponse.json({ totalSales: totals[0]?.totalSales || 0, billCount: totals[0]?.billCount || 0, recentBills: bills.map(b => ({ ...b, _id: String(b._id) })), trending: trending.map(t => ({ name: t._id, quantity: t.quantity })) });
  } catch { return NextResponse.json({ error: "Database unavailable" }, { status: 503 }); }
}
