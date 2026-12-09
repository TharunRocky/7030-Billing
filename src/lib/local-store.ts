"use client";
import type { Bill, Category, Product } from "@/types";
const KEYS = { categories: "billing_categories", products: "billing_products", bills: "billing_bills" };
function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try { const value = localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; } catch { return fallback; }
}
function write<T>(key: string, value: T) { if (typeof window !== "undefined") localStorage.setItem(key, JSON.stringify(value)); }
export const getLocalCategories = () => read<Category[]>(KEYS.categories, []);
export const saveLocalCategories = (items: Category[]) => write(KEYS.categories, items);
export const getLocalProducts = () => read<Product[]>(KEYS.products, []);
export const saveLocalProducts = (items: Product[]) => write(KEYS.products, items);
export const getLocalBills = () => read<Bill[]>(KEYS.bills, []);
export const saveLocalBills = (items: Bill[]) => write(KEYS.bills, items);
export function upsertLocalBill(bill: Bill) {
  const bills = getLocalBills(); const index = bills.findIndex(x => x.billNumber === bill.billNumber);
  if (index >= 0) bills[index] = bill; else bills.unshift(bill);
  saveLocalBills(bills);
}
