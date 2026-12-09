"use client";
import jsPDF from "jspdf";

type DailySales = { date: string; sales: number; billCount: number };
async function getLogoData(): Promise<string | null> {
  try {
    const response = await fetch("/images/shop-logo.webp");
    if (!response.ok) return null;
    const bitmap = await createImageBitmap(await response.blob());
    const canvas = document.createElement("canvas"); canvas.width = bitmap.width; canvas.height = bitmap.height;
    const context = canvas.getContext("2d"); if (!context) return null;
    context.drawImage(bitmap, 0, 0); bitmap.close(); return canvas.toDataURL("image/png");
  } catch { return null; }
}
const money = (n: number) => `Rs. ${Number(n || 0).toFixed(2)}`;
export async function downloadDailySalesPdf(daily: DailySales[], from: string, to: string, totalSales: number, totalBills: number) {
  if (!daily.length) return;
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const logo = await getLogoData();
  if (logo) doc.addImage(logo, "PNG", 87, 12, 36, 36);
  let y = logo ? 55 : 22;
  doc.setFont("helvetica", "bold"); doc.setFontSize(18); doc.text("70/30", 105, y, { align: "center" }); y += 7;
  doc.setFontSize(10); doc.text("COFFEE AND HEALTHY EATS", 105, y, { align: "center" }); y += 8;
  doc.setFontSize(13); doc.text("DAILY SALES SUMMARY", 14, y); y += 7;
  doc.setFont("helvetica", "normal"); doc.setFontSize(10); doc.text(`Period: ${from} to ${to}`, 14, y); y += 10;
  doc.setFont("helvetica", "bold"); doc.text("DATE", 16, y); doc.text("BILLS", 135, y, { align: "right" }); doc.text("SALES", 194, y, { align: "right" }); y += 3;
  doc.line(14, y, 196, y); y += 7;
  doc.setFont("helvetica", "normal");
  daily.forEach((day) => {
    if (y > 270) { doc.addPage(); y = 20; }
    doc.text(new Date(`${day.date}T12:00:00`).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }), 16, y);
    doc.text(String(day.billCount), 135, y, { align: "right" });
    doc.text(money(day.sales), 194, y, { align: "right" }); y += 8;
  });
  y += 3; doc.line(14, y, 196, y); y += 9;
  doc.setFont("helvetica", "bold"); doc.setFontSize(11); doc.text("TOTAL BILLS", 16, y); doc.text(String(totalBills), 135, y, { align: "right" }); y += 9;
  doc.setFontSize(14); doc.text("TOTAL SALES", 16, y); doc.text(money(totalSales), 194, y, { align: "right" });
  doc.save(`7030-daily-sales-${from}-to-${to}.pdf`);
}
