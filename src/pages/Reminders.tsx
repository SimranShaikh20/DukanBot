import { useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useStore } from "@/store/StoreProvider";
import { buildReminderPayload, sendToOpenClaw } from "@/lib/openclaw";
import { BellRing, Send, AlertTriangle, Clock, Loader2, Check, AlertCircle } from "lucide-react";
import { PaymentBadge } from "@/components/StatusBadges";
import { formatDateIN, formatINR } from "@/lib/format";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const Reminders = () => {
  const { orders, settings, ordersLoading } = useStore();
  const [bulkSending, setBulkSending] = useState(false);
  const [rowState, setRowState] = useState<Record<string, "idle" | "sending" | "sent">>({});

  const due = useMemo(
    () => orders
      .filter((o) => o.paymentStatus !== "PAID")
      .sort((a, b) => +new Date(a.paymentDue) - +new Date(b.paymentDue)),
    [orders]
  );

  const webhookSet = !!settings.openclawWebhookUrl?.trim();

  const sendOne = async (orderId: string) => {
    const order = due.find((o) => o.id === orderId);
    if (!order) return;
    if (!webhookSet) {
      toast.error("Set your OpenClaw Webhook URL in Settings first");
      return;
    }
    setRowState((s) => ({ ...s, [orderId]: "sending" }));
    const res = await sendToOpenClaw(
      settings.openclawWebhookUrl,
      buildReminderPayload(order, settings)
    );
    if (res.ok) {
      toast.success(`Reminder sent to ${order.customerName} via OpenClaw ✓`);
      setRowState((s) => ({ ...s, [orderId]: "sent" }));
      setTimeout(() => setRowState((s) => ({ ...s, [orderId]: "idle" })), 3000);
    } else {
      toast.error("Failed — check your OpenClaw webhook URL");
      setRowState((s) => ({ ...s, [orderId]: "idle" }));
    }
  };

  const sendBulk = async () => {
    if (due.length === 0) return;
    if (!webhookSet) {
      toast.error("Set your OpenClaw Webhook URL in Settings first");
      return;
    }
    setBulkSending(true);
    let okCount = 0;
    let failCount = 0;
    for (const o of due) {
      setRowState((s) => ({ ...s, [o.id]: "sending" }));
      const res = await sendToOpenClaw(
        settings.openclawWebhookUrl,
        buildReminderPayload(o, settings)
      );
      if (res.ok) {
        okCount++;
        setRowState((s) => ({ ...s, [o.id]: "sent" }));
      } else {
        failCount++;
        setRowState((s) => ({ ...s, [o.id]: "idle" }));
      }
    }
    setBulkSending(false);
    if (failCount === 0) toast.success(`${okCount} reminders sent via OpenClaw 🦞`);
    else toast.error(`${okCount} sent, ${failCount} failed — check webhook URL`);
  };

  return (
    <AppLayout>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">🔔 Payment Reminders</h1>
          <p className="text-sm text-muted-foreground">{due.length} pending / overdue payments</p>
        </div>
        <Button
          onClick={sendBulk}
          disabled={due.length === 0 || bulkSending || !webhookSet}
          className="bg-gradient-whatsapp text-accent-foreground shadow-float hover:opacity-95"
        >
          {bulkSending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
          {bulkSending ? "Sending..." : `Send All Reminders (${due.length})`}
        </Button>
      </div>

      {!webhookSet && (
        <Card className="p-3 mb-4 border-warning/40 bg-warning/10">
          <div className="flex items-start gap-2">
            <AlertCircle className="h-4 w-4 text-warning mt-0.5 shrink-0" />
            <p className="text-sm text-foreground/85">
              OpenClaw not connected.{" "}
              <Link to="/settings#openclaw" className="font-semibold text-primary underline">
                Go to Settings
              </Link>{" "}
              to set up.
            </p>
          </div>
        </Card>
      )}

      {ordersLoading && orders.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="h-10 w-10 mx-auto rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground mt-3">Loading...</p>
        </Card>
      ) : due.length === 0 ? (
        <Card className="p-12 text-center border-dashed border-2 bg-success/5 border-success/30">
          <div className="text-6xl mb-3">🎉</div>
          <p className="font-display font-bold text-xl">Sab paid hain!</p>
          <p className="text-sm text-muted-foreground mt-1">Koi pending payment nahi hai. Shaandar!</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 gap-3">
          {due.map((o) => {
            const Icon = o.paymentStatus === "OVERDUE" ? AlertTriangle : Clock;
            const state = rowState[o.id] ?? "idle";
            return (
              <Card key={o.id} className="p-4 shadow-card animate-fade-in border-l-4" style={{
                borderLeftColor: o.paymentStatus === "OVERDUE" ? "hsl(var(--destructive))" : "hsl(var(--warning))",
              }}>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <div className="font-mono text-xs font-bold text-primary">{o.orderId}</div>
                    <div className="font-display font-bold">{o.customerName}</div>
                    <div className="text-xs text-muted-foreground">{o.whatsapp}</div>
                  </div>
                  <PaymentBadge status={o.paymentStatus} />
                </div>
                <div className="flex items-center gap-3 text-sm mb-3">
                  <span className="font-display font-bold text-lg text-primary">{formatINR(o.amount)}</span>
                  <span className="text-muted-foreground flex items-center gap-1">
                    <Icon className="h-3.5 w-3.5" /> Due {formatDateIN(o.paymentDue)}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{o.items}</p>
                <Button
                  onClick={() => sendOne(o.id)}
                  disabled={!webhookSet || state === "sending"}
                  className={cn(
                    "w-full transition-colors",
                    state === "sent"
                      ? "bg-success text-success-foreground hover:bg-success"
                      : "bg-gradient-whatsapp text-accent-foreground shadow-float hover:opacity-95"
                  )}
                >
                  {state === "sending" ? (
                    <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                  ) : state === "sent" ? (
                    <Check className="h-4 w-4 mr-1" />
                  ) : (
                    <BellRing className="h-4 w-4 mr-1" />
                  )}
                  {state === "sending" ? "Sending..." : state === "sent" ? "Sent ✓" : "Send Reminder"}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
    </AppLayout>
  );
};

export default Reminders;
