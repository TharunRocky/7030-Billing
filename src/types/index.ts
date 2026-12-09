export type Category = {
  _id?: string; id?: string; name: string; slug: string; active: boolean;
  createdAt?: string; updatedAt?: string;
};
export type Product = {
  _id?: string; id?: string; name: string; categoryId: string; price: number; imageData?: string;
  active: boolean; createdAt?: string; updatedAt?: string;
};
export type BillItem = {
  productId: string; name: string; price: number; quantity: number; total: number;
};
export type Bill = {
  _id?: string; billNumber: string; items: BillItem[]; subTotal: number; total: number;
  status: "pending" | "synced"; createdAt: string; paymentMode?: "CASH" | "UPI" | "CARD";
};
export type DashboardSummary = { totalSales: number; billCount: number };
