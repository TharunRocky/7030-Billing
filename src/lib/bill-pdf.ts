"use client";

import jsPDF from "jspdf";
import type { Bill } from "@/types";

const money = (amount: number) => `Rs. ${Number(amount || 0).toFixed(2)}`;

async function getLogoData(): Promise<string | null> {
  try {
    const response = await fetch("/images/shop-logo.webp");
    if (!response.ok) return null;
    const bitmap = await createImageBitmap(await response.blob());
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext("2d");
    if (!context) return null;
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    return canvas.toDataURL("image/png");
  } catch {
    return null;
  }
}

export async function downloadBillPdf(bill: Bill) {
  const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
  const logo = await getLogoData();
  if (logo) doc.addImage(logo, "PNG", 87, 10, 36, 36);

  let y = logo ? 54 : 20;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.text("70/30", 105, y, { align: "center" });
  y += 6;
  doc.setFontSize(10);
  doc.text("COFFEE AND HEALTHY EATS", 105, y, { align: "center" });
  y += 12;

  doc.setFontSize(15);
  doc.text("TAX INVOICE / CASH BILL", 14, y);
  y += 9;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text(`Bill Number: ${bill.billNumber}`, 14, y);
  doc.text(`Date: ${new Date(bill.createdAt).toLocaleString("en-IN")}`, 14, y + 6);
  doc.text(`Payment: ${bill.paymentMode || "CASH"}`, 140, y);
  y += 16;

  const columns = { item: 14, quantity: 132, price: 158, amount: 194 };
  doc.setFont("helvetica", "bold");
  doc.text("ITEM", columns.item, y);
  doc.text("QTY", columns.quantity, y, { align: "right" });
  doc.text("PRICE", columns.price, y, { align: "right" });
  doc.text("AMOUNT", columns.amount, y, { align: "right" });
  y += 3;
  doc.line(14, y, 196, y);
  y += 7;

  doc.setFont("helvetica", "normal");
  for (const item of bill.items) {
    const itemLines = doc.splitTextToSize(item.name, 105) as string[];
    const rowHeight = Math.max(7, itemLines.length * 5);
    if (y + rowHeight > 270) {
      doc.addPage();
      y = 20;
    }
    doc.text(itemLines, columns.item, y);
    doc.text(String(item.quantity), columns.quantity, y, { align: "right" });
    doc.text(money(item.price), columns.price, y, { align: "right" });
    doc.text(money(item.total), columns.amount, y, { align: "right" });
    y += rowHeight;
  }

  if (y > 245) {
    doc.addPage();
    y = 20;
  }
  y += 3;
  doc.line(120, y, 196, y);
  y += 9;
  doc.text("Subtotal", 150, y, { align: "right" });
  doc.text(money(bill.subTotal), 194, y, { align: "right" });
  y += 9;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(13);
  doc.text("GRAND TOTAL", 150, y, { align: "right" });
  doc.text(money(bill.total), 194, y, { align: "right" });
  y += 16;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text("Thank you! Visit Again", 105, y, { align: "center" });
  doc.text("Have a lovely day", 105, y + 6, { align: "center" });

  const safeBillNumber = bill.billNumber.replace(/[^a-zA-Z0-9-_]/g, "-");
  doc.save(`7030-invoice-${safeBillNumber}.pdf`);
}
