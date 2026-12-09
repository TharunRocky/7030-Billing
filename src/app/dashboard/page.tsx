"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import AppShell from "@/components/AppShell";
import AuthGuard from "@/components/AuthGuard";
import { getLocalBills } from "@/lib/local-store";
import { downloadBillPdf } from "@/lib/bill-pdf";
import { formatCurrency } from "@/lib/utils";
import type { DashboardSummary, Bill } from "@/types";

type Trending = { name: string; quantity: number };
type BillHistoryResponse = { bills: Bill[]; total: number; hasMore: boolean };
const PAGE_SIZE = 10;

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary>({ totalSales: 0, billCount: 0 });
  const [history, setHistory] = useState<Bill[]>([]);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [historyServerCount, setHistoryServerCount] = useState(0);
  const [historyHasMore, setHistoryHasMore] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [downloadingBill, setDownloadingBill] = useState<string | null>(null);
  const [trending, setTrending] = useState<Trending[]>([]);

  const loadHistory = useCallback(async (offset = 0) => {
    setHistoryLoading(true);
    try {
      const response = await fetch(`/api/bills?limit=${PAGE_SIZE}&offset=${offset}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Unable to load bill history");
      const data = await response.json() as BillHistoryResponse;
      const localPending = offset === 0 ? getLocalBills().filter((bill) => bill.status === "pending") : [];
      if (offset === 0) {
        const merged = new Map<string, Bill>();
        [...data.bills, ...localPending].forEach((bill) => {
          if (!merged.has(bill.billNumber)) merged.set(bill.billNumber, bill);
        });
        setHistory([...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      } else {
        setHistory((current) => {
          const merged = new Map(current.map((bill) => [bill.billNumber, bill]));
          data.bills.forEach((bill) => { if (!merged.has(bill.billNumber)) merged.set(bill.billNumber, bill); });
          return [...merged.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        });
      }
      setHistoryTotal(data.total + localPending.filter((localBill) => !data.bills.some((serverBill) => serverBill.billNumber === localBill.billNumber)).length);
      setHistoryServerCount(offset + data.bills.length);
      setHistoryHasMore(data.hasMore);
    } catch {
      const localBills = getLocalBills().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setHistory(offset === 0 ? localBills.slice(0, PAGE_SIZE) : localBills.slice(0, offset + PAGE_SIZE));
      setHistoryTotal(localBills.length);
      setHistoryServerCount(Math.min(offset + PAGE_SIZE, localBills.length));
      setHistoryHasMore(offset + PAGE_SIZE < localBills.length);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch("/api/dashboard", { cache: "no-store" });
        if (!response.ok) throw new Error("Dashboard summary unavailable");
        const data = await response.json();
        setSummary({ totalSales: data.totalSales, billCount: data.billCount });
        setTrending(data.trending || []);
      } catch {
        const local = getLocalBills();
        const today = new Date().toDateString();
        const todayBills = local.filter((bill) => new Date(bill.createdAt).toDateString() === today);
        setSummary({
          totalSales: todayBills.reduce((sum, bill) => sum + bill.total, 0),
          billCount: todayBills.length
        });
        const counts = new Map<string, number>();
        local.forEach((bill) => bill.items.forEach((item) => counts.set(item.name, (counts.get(item.name) || 0) + item.quantity)));
        setTrending([...counts.entries()].map(([name, quantity]) => ({ name, quantity })).sort((a, b) => b.quantity - a.quantity).slice(0, 5));
      }
    }
    void loadDashboard();
    void loadHistory(0);
  }, [loadHistory]);

  async function handleDownload(bill: Bill) {
    setDownloadingBill(bill.billNumber);
    try {
      await downloadBillPdf(bill);
    } finally {
      setDownloadingBill(null);
    }
  }

  return (
    <AuthGuard>
      <AppShell>
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="eyebrow">Your shop at a glance</div>
            <h1 className="page-title mt-1 text-3xl md:text-4xl">Overview</h1>
            <p className="mt-2 text-sm text-[#887d73]">Here&apos;s how 70/30 is doing today.</p>
          </div>
          <Link href="/billing" className="btn">＋ Create new bill</Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card">
            <div className="text-sm font-semibold text-[#887d73]">Today&apos;s revenue</div>
            <div className="stat-number mt-4">{formatCurrency(summary.totalSales)}</div>
            <p className="mt-1 text-xs text-[#a2978c]">Total sales recorded today</p>
          </div>
          <div className="card">
            <div className="text-sm font-semibold text-[#887d73]">Bills generated</div>
            <div className="stat-number mt-4">{summary.billCount}</div>
            <p className="mt-1 text-xs text-[#a2978c]">Customer transactions today</p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
          <section className="card">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="eyebrow">Invoices</div>
                <h2 className="mt-1 text-lg font-bold text-[#351505]">Bill history</h2>
                <p className="mt-1 text-xs text-[#a2978c]">{historyTotal} generated invoice{historyTotal === 1 ? "" : "s"}</p>
              </div>
              <Link href="/reports" className="text-sm font-bold text-[#a76531]">View reports →</Link>
            </div>

            {history.length ? (
              <div>
                {history.map((bill) => (
                  <div key={bill.billNumber} className="flex flex-col gap-3 border-t border-[#f1ebe3] py-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#351505]">{bill.billNumber}</div>
                      <div className="mt-1 text-xs text-[#a2978c]">
                        {new Date(bill.createdAt).toLocaleString("en-IN")} · {bill.items.length} item{bill.items.length === 1 ? "" : "s"} · {bill.paymentMode || "CASH"}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <div className="font-bold text-[#351505]">{formatCurrency(bill.total)}</div>
                      <button
                        type="button"
                        className="rounded-lg border border-[#e8d8c5] px-3 py-2 text-xs font-bold text-[#8e552b] transition hover:bg-[#faf1e3] disabled:opacity-60"
                        onClick={() => void handleDownload(bill)}
                        disabled={downloadingBill === bill.billNumber}
                      >
                        {downloadingBill === bill.billNumber ? "Preparing…" : "↓ Download bill"}
                      </button>
                    </div>
                  </div>
                ))}
                {historyHasMore && (
                  <button
                    type="button"
                    className="mt-3 w-full rounded-xl border border-[#eee6dc] px-4 py-3 text-sm font-bold text-[#8e552b] hover:bg-[#faf8f3] disabled:opacity-60"
                    onClick={() => void loadHistory(historyServerCount)}
                    disabled={historyLoading}
                  >
                    {historyLoading ? "Loading…" : "Load older bills"}
                  </button>
                )}
              </div>
            ) : (
              <div className="rounded-xl bg-[#faf8f3] p-8 text-center text-sm text-[#887d73]">
                {historyLoading ? "Loading bill history…" : "No bills yet. Your first sale is one click away."}
              </div>
            )}
          </section>

          <section className="card">
            <div className="eyebrow">Customer favourites</div>
            <h2 className="mt-1 text-lg font-bold text-[#351505]">Most ordered products</h2>
            <p className="mt-1 text-xs text-[#a2978c]">Ranked by units sold across recorded bills.</p>
            <div className="mt-4 space-y-3">
              {trending.length ? trending.map((product, index) => (
                <div key={product.name} className="flex items-center gap-3">
                  <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#faf1e3] text-xs font-extrabold text-[#9b6235]">{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold text-[#351505]">{product.name}</div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#f1ebe3]">
                      <div className="h-full rounded-full bg-[#b9783e]" style={{ width: `${Math.max(8, product.quantity / Math.max(...trending.map((item) => item.quantity)) * 100)}%` }} />
                    </div>
                  </div>
                  <span className="text-xs font-bold text-[#887d73]">{product.quantity} sold</span>
                </div>
              )) : <p className="py-6 text-center text-sm text-[#887d73]">Product trends will appear after your first sales.</p>}
            </div>
          </section>
        </div>
      </AppShell>
    </AuthGuard>
  );
}
