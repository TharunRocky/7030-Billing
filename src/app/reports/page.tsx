"use client";
import Image from "next/image";
import { useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import AppShell from "@/components/AppShell";
import { getLocalBills } from "@/lib/local-store";
import { downloadDailySalesPdf } from "@/lib/report-pdf";
import { formatCurrency } from "@/lib/utils";

type DailySales = { date: string; sales: number; billCount: number };
export default function ReportsPage() {
  const today = new Date().toLocaleDateString("en-CA");
  const [from, setFrom] = useState(today), [to, setTo] = useState(today);
  const [daily, setDaily] = useState<DailySales[]>([]), [totalSales, setTotalSales] = useState(0), [totalBills, setTotalBills] = useState(0);
  const [loaded, setLoaded] = useState(false), [error, setError] = useState("");
  async function search() {
    setError("");
    try {
      const response = await fetch(`/api/reports/daily?from=${from}&to=${to}`, { cache: "no-store" });
      if (!response.ok) throw new Error(response.status === 403 ? "Admin access is required." : "Could not load sales report. Check the database connection.");
      const data = await response.json(); setDaily(data.daily); setTotalSales(data.totalSales); setTotalBills(data.totalBills);
    } catch (e) {
      if (e instanceof Error && e.message.includes("Admin access")) { setError(e.message); setLoaded(true); return; }
      const bills = getLocalBills().filter(b => b.createdAt.slice(0, 10) >= from && b.createdAt.slice(0, 10) <= to);
      const grouped = new Map<string, DailySales>();
      bills.forEach(b => { const date = b.createdAt.slice(0, 10); const item = grouped.get(date) || { date, sales: 0, billCount: 0 }; item.sales += b.total; item.billCount += 1; grouped.set(date, item); });
      const cursor = new Date(`${from}T12:00:00`), last = new Date(`${to}T12:00:00`), rows: DailySales[] = [];
      while (cursor <= last) { const date = cursor.toLocaleDateString("en-CA"); rows.push(grouped.get(date) || { date, sales: 0, billCount: 0 }); cursor.setDate(cursor.getDate() + 1); }
      setDaily(rows); setTotalSales(rows.reduce((s, x) => s + x.sales, 0)); setTotalBills(rows.reduce((s, x) => s + x.billCount, 0));
      setError("Showing this device's locally saved bills. Connect to MongoDB to see sales from all devices.");
    }
    setLoaded(true);
  }
  return <AuthGuard><AppShell>
    <div className="mb-7"><div className="eyebrow">Understand your sales</div><h1 className="page-title mt-1 text-3xl md:text-4xl">Daily sales report</h1><p className="mt-2 text-sm text-[#887d73]">A simple day-wise summary of sales and bill count.</p></div>
    <section className="card mb-5"><div className="mb-4"><h2 className="font-bold text-[#351505]">Choose a date range</h2><p className="mt-1 text-xs text-[#a2978c]">Each day appears once, including days with no sales.</p></div><div className="flex flex-wrap items-end gap-3"><label className="min-w-[150px] flex-1"><span className="label">From date</span><input className="field" type="date" value={from} max={to} onChange={e=>setFrom(e.target.value)}/></label><label className="min-w-[150px] flex-1"><span className="label">To date</span><input className="field" type="date" value={to} min={from} onChange={e=>setTo(e.target.value)}/></label><button className="btn" onClick={search}>Generate report →</button><button className="btn-secondary" disabled={!loaded || !daily.length} onClick={()=>void downloadDailySalesPdf(daily,from,to,totalSales,totalBills)}>↓ Download PDF</button></div></section>
    {error && <div className="mb-4 rounded-xl border border-[#ead7bd] bg-[#fff8ed] p-3 text-sm text-[#79552f]">{error}</div>}
    {loaded && <><div className="mb-5 grid gap-4 sm:grid-cols-2"><div className="card"><div className="text-sm font-semibold text-[#887d73]">Total sales</div><div className="stat-number mt-2">{formatCurrency(totalSales)}</div></div><div className="card"><div className="text-sm font-semibold text-[#887d73]">Total bills</div><div className="stat-number mt-2">{totalBills}</div></div></div>
      <section className="card"><div className="mb-4 flex items-center gap-3"><Image src="/images/shop-logo.webp" alt="70/30 shop logo" width={52} height={52} className="rounded-full"/><div><h2 className="font-extrabold text-[#351505]">70/30 – Coffee and Healthy Eats</h2><p className="text-xs text-[#887d73]">Daily sales summary · {from} to {to}</p></div></div>
        <div className="grid grid-cols-[1fr_75px_110px] gap-2 border-y border-[#eee6dc] py-3 text-xs font-bold uppercase tracking-wide text-[#887d73]"><span>Day</span><span className="text-right">Bills</span><span className="text-right">Sales</span></div>
        {daily.map(day=><div key={day.date} className="grid grid-cols-[1fr_75px_110px] gap-2 border-b border-[#f1ebe3] py-3 text-sm"><span className="font-medium text-[#351505]">{new Date(`${day.date}T12:00:00`).toLocaleDateString("en-IN",{weekday:"short",day:"2-digit",month:"short",year:"numeric"})}</span><span className="text-right text-[#887d73]">{day.billCount}</span><span className="text-right font-bold text-[#351505]">{formatCurrency(day.sales)}</span></div>)}
        <div className="mt-4 flex items-center justify-between rounded-xl bg-[#faf4e9] p-4"><div><div className="text-xs font-bold uppercase tracking-wide text-[#887d73]">Grand total</div><div className="mt-1 text-sm font-semibold text-[#351505]">{totalBills} bills</div></div><div className="text-xl font-extrabold text-[#351505]">{formatCurrency(totalSales)}</div></div>
      </section></>}
  </AppShell></AuthGuard>;
}
