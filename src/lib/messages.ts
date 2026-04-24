import { Order, Settings } from "@/types/dukan";
import { formatDateIN, formatINR } from "@/lib/format";

export const buildConfirmationMessage = (o: Order): string =>
  `🏪 *DukanBot Order Confirmation*

Namaste ${o.customerName} ji! 🙏

Your order has been received:
📦 ${o.items}
💰 Total: ${formatINR(o.amount)}
📅 Payment Due: ${formatDateIN(o.paymentDue)}

Order ID: ${o.orderId}

For order status reply with: STATUS ${o.orderId}

Thank you for shopping with us! 🛒`;

export const buildReminderMessage = (o: Order, settings: Settings): string =>
  `⚠️ *Payment Reminder*

Namaste ${o.customerName} ji! 🙏

This is a gentle reminder for your pending payment:
📦 Order: ${o.items}
💰 Amount Due: ${formatINR(o.amount)}
📅 Due Date: ${formatDateIN(o.paymentDue)}
Order ID: ${o.orderId}

Please pay at your earliest convenience.
UPI: ${settings.upiId || "(set UPI ID in Settings)"}

Thank you! 🙏`;

export const waLink = (whatsapp: string, message: string): string => {
  const phone = whatsapp.replace(/\D/g, "");
  return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
};
