import { NextResponse } from "next/server";
import type { Document } from "mongodb";
import { getDb } from "@/lib/db";
import { requireApiAuth } from "@/lib/server-auth";
import type { BillItem } from "@/types";

interface StoredBill extends Document {
  billNumber: string;
  items: BillItem[];
  subTotal: number;
  total: number;
  status: "pending" | "synced";
  createdAt: string;
  paymentMode?: "CASH" | "UPI" | "CARD";
}

export async function GET(req: Request) {
  const auth = await requireApiAuth();
  if (auth) return auth;

  try {
    const url = new URL(req.url);
    const requestedLimit = Number(url.searchParams.get("limit") || 10);
    const requestedOffset = Number(url.searchParams.get("offset") || 0);
    const limit = Number.isInteger(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 50) : 10;
    const offset = Number.isInteger(requestedOffset) ? Math.max(requestedOffset, 0) : 0;
    const db = await getDb();
    const collection = db.collection<StoredBill>("bills");
    const [bills, total] = await Promise.all([
      collection.find({}).sort({ createdAt: -1 }).skip(offset).limit(limit).toArray(),
      collection.countDocuments({})
    ]);

    return NextResponse.json({
      bills: bills.map((bill: StoredBill) => ({ ...bill, _id: String(bill._id) })),
      total,
      hasMore: offset + bills.length < total
    });
  } catch {
    return NextResponse.json({ error: "Unable to load bill history" }, { status: 503 });
  }
}
