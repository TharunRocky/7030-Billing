
"use client";

import { openDB, type DBSchema, type IDBPDatabase } from "idb";
import type { Bill } from "@/types";

interface BillingDB extends DBSchema {
  pendingBills: { key: string; value: Bill };
  metadata: { key: string; value: string };
}

const DB_NAME = "billing-app-local";

let dbPromise: Promise<IDBPDatabase<BillingDB>> | null = null;

function getDb() {
  if (typeof window === "undefined" || !window.indexedDB) {
    return Promise.reject(
      new Error("IndexedDB is unavailable in this environment")
    );
  }

  if (!dbPromise) {
    dbPromise = openDB<BillingDB>(DB_NAME, 1, {
      upgrade(db) {
        if (!db.objectStoreNames.contains("pendingBills")) {
          db.createObjectStore("pendingBills", {
            keyPath: "billNumber",
          });
        }

        if (!db.objectStoreNames.contains("metadata")) {
          db.createObjectStore("metadata");
        }
      },
    });
  }

  return dbPromise;
}

export async function addPendingBill(bill: Bill) {
  return (await getDb()).put("pendingBills", bill);
}

export async function getPendingBills() {
  return (await getDb()).getAll("pendingBills");
}

export async function removePendingBill(billNumber: string) {
  return (await getDb()).delete("pendingBills", billNumber);
}

export async function getMeta(key: string) {
  return (await getDb()).get("metadata", key);
}

export async function setMeta(key: string, value: string) {
  return (await getDb()).put("metadata", value, key);
}
