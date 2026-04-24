import { Order, Settings } from "@/types/dukan";
import { formatINR } from "@/lib/format";

export type OpenClawMessageType = "confirmation" | "reminder" | "test";

export interface OpenClawPayload {
  message: string;
  to: string;
  type: OpenClawMessageType;
  order_id?: string;
}

export const buildConfirmationPayload = (
  order: Order,
  settings: Settings
): OpenClawPayload => ({
  message: `Hello ${order.customerName}! Your order ${order.orderId} from ${
    settings.storeName || "our store"
  } worth ₹${order.amount} has been confirmed. Thank you! 🙏`,
  to: order.whatsapp,
  type: "confirmation",
  order_id: order.orderId,
});

export const buildReminderPayload = (
  order: Order,
  settings: Settings
): OpenClawPayload => ({
  message: `Hello ${order.customerName}, your payment of ₹${order.amount} for order ${
    order.orderId
  } from ${settings.storeName || "our store"} is overdue. Please pay on UPI: ${
    settings.upiId || "(set UPI in Settings)"
  }. Thank you! 🙏`,
  to: order.whatsapp,
  type: "reminder",
  order_id: order.orderId,
});

const isLocalUrl = (url: string): boolean => {
  try {
    const u = new URL(url);
    return (
      u.hostname === "localhost" ||
      u.hostname === "127.0.0.1" ||
      u.hostname === "0.0.0.0" ||
      u.hostname.endsWith(".local")
    );
  } catch {
    return false;
  }
};

export type SendOutcome = "ok" | "blocked_local" | "error";

export const sendToOpenClaw = async (
  webhookUrl: string,
  payload: OpenClawPayload
): Promise<{ ok: boolean; outcome: SendOutcome; error?: string }> => {
  if (!webhookUrl || !webhookUrl.trim()) {
    return { ok: false, outcome: "error", error: "Webhook URL not configured" };
  }
  const local = isLocalUrl(webhookUrl);
  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      // Local daemons typically don't send CORS headers — use no-cors so the
      // request is at least fired off (response will be opaque).
      mode: local ? "no-cors" : "cors",
    });
    // In no-cors mode, status is 0 and we can't read it — treat as success.
    if (local || res.ok) return { ok: true, outcome: "ok" };
    return { ok: false, outcome: "error", error: `HTTP ${res.status}` };
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Network error";
    if (local) {
      // Hosted HTTPS preview cannot reach http://localhost — mixed content / CORS.
      return { ok: false, outcome: "blocked_local", error: message };
    }
    return { ok: false, outcome: "error", error: message };
  }
};


// Re-export INR helper for convenience
export { formatINR };
