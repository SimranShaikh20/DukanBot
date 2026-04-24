export type PaymentStatus = "PAID" | "PENDING" | "OVERDUE";

// Order shape used throughout the UI (camelCase, derived from Supabase row)
export interface Order {
  id: string; // uuid (db primary key)
  orderId: string; // DKN-001 (display id)
  customerName: string;
  whatsapp: string; // +91XXXXXXXXXX
  items: string;
  amount: number;
  orderTime: string; // ISO created_at
  paymentDue: string; // ISO date
  paymentStatus: PaymentStatus;
  notes?: string;
}

export interface Settings {
  storeName: string;
  ownerName: string;
  storeWhatsapp: string;
  upiId: string;
  reminderTiming: "1_day_before" | "on_due_date" | "1_day_after";
  openclawWebhookUrl: string;
}
