"use client";
import { getPendingBills, removePendingBill } from "@/lib/offline-db";
import { getLocalBills, upsertLocalBill } from "@/lib/local-store";
export async function syncPendingBills() {
  if (typeof navigator !== "undefined" && !navigator.onLine) return { synced: 0, skipped: 0 };
  const pending = await getPendingBills();
  if (!pending.length) return { synced: 0, skipped: 0 };
  const response = await fetch("/api/bills/sync", {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bills: pending })
  });
  if (!response.ok) throw new Error("Sync failed");
  const result = await response.json() as { synced?: string[]; skipped?: string[] };
  const syncedBills = result.synced ?? [];
  for (const billNumber of syncedBills) {
    await removePendingBill(billNumber);
    const local = getLocalBills().find(b => b.billNumber === billNumber);
    if (local) upsertLocalBill({ ...local, status: "synced" });
  }
  return { synced: syncedBills.length, skipped: (result.skipped ?? []).length };
}
