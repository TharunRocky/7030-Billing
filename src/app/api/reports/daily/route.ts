import { NextResponse } from "next/server";
import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { requireApiRole } from "@/lib/server-auth";

interface DailySalesRow extends Document {
  date: string;
  sales: number;
  billCount: number;
}

type DailySalesEntry = Pick<DailySalesRow, "date" | "sales" | "billCount">;

export async function GET(req: Request) {
  const auth = await requireApiRole("admin");
  if (auth) return auth;

  try {
    const url = new URL(req.url);
    const from = url.searchParams.get("from") || "2000-01-01";
    const to = url.searchParams.get("to") || "2100-12-31";
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || from > to) {
      return NextResponse.json({ error: "Invalid date range" }, { status: 400 });
    }

    const db = await getDb();
    const start = new Date(`${from}T00:00:00.000+05:30`);
    const end = new Date(`${to}T23:59:59.999+05:30`);
    const rows = await db.collection("bills").aggregate<DailySalesRow>([
      { $match: { createdAt: { $gte: start.toISOString(), $lte: end.toISOString() } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: { $toDate: "$createdAt" }, timezone: "Asia/Kolkata" } }, sales: { $sum: "$total" }, billCount: { $sum: 1 } } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, date: "$_id", sales: 1, billCount: 1 } }
    ]).toArray();

    const byDate = new Map<string, DailySalesEntry>(
      rows.map((row: DailySalesRow): [string, DailySalesEntry] => [row.date, row])
    );
    const daily: DailySalesEntry[] = [];
    const cursor = new Date(`${from}T12:00:00.000+05:30`);
    const last = new Date(`${to}T12:00:00.000+05:30`);
    while (cursor <= last) {
      const date = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(cursor);
      daily.push(byDate.get(date) ?? { date, sales: 0, billCount: 0 });
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    return NextResponse.json({
      daily,
      totalSales: daily.reduce((sum, day) => sum + day.sales, 0),
      totalBills: daily.reduce((sum, day) => sum + day.billCount, 0)
    });
  } catch {
    return NextResponse.json({ error: "Database unavailable" }, { status: 503 });
  }
}
