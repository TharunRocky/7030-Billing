"use client";
import { format } from "date-fns";
import { getMeta, setMeta } from "@/lib/offline-db";
export async function nextBillNumber() {
  const datePart = format(new Date(), "yyyyMMdd");
  const key = `billcounter-${datePart}`;
  const counter = Number(await getMeta(key) || "0") + 1;
  await setMeta(key, String(counter));
  return `BILL-${datePart}-${String(counter).padStart(4, "0")}`;
}
