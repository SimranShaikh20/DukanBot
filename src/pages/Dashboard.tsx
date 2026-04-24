import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ShoppingBag, Clock, Wallet, AlertTriangle, Plus, MessageCircle, BellRing, Cog, RefreshCw, Loader2, Check, AlertCircle } from "lucide-react";
import { AppLayout } from "@/components/AppLayout";
import { StatCard } from "@/components/StatCard";
import { OrdersList } from "@/components/OrdersList";
import { AddOrderModal } from "@/components/AddOrderModal";
import { OrderDetailModal } from "@/components/OrderDetailModal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useStore } from "@/store/StoreProvider";
import { Order } from "@/types/dukan";
import { formatINR } from "@/lib/format";
import { buildConfirmationPayload, buildReminderPayload, sendToOpenClaw } from "@/lib/openclaw";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const isToday = (iso: string) => {
  const d = new Date(iso);
  const t = new Date();
  return d.toDateString() === t.toDateString();
};

type SendKind = "confirmation" | "reminder";
type SendState = { sending: boolean; sentAt: number | null };

const Dashboard = () => {
  const { orders, settings, ordersLoading, ordersError, refreshOrders } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [detail, setDetail] = useState<Order | null>(null);
  const [sendState, setSendState] = useState<Record<SendKind, SendState>>({
    confirmation: { sending: false, sentAt: null },
    reminder: { sending: false, sentAt: null },
  });

  const stats = useMemo(() => {
    const today = orders.filter((o) => isToday(o.orderTime));
    const pending = orders.filter((o) => o.paymentStatus === "PENDING");
    const overdue = orders.filter((o) => o.paymentStatus === "OVERDUE");
    const revenueToday = today.reduce((s, o) => s + o.amount, 0);
    return {
      todayCount: today.length,
      pending: pending.length,
      overdue: overdue.length,
      revenue: revenueToday,
    };
  }, [orders]);

  const sortedOrders = useMemo(
    () => [...orders].sort((a, b) => +new Date(b.orderTime) - +new Date(a.orderTime)).slice(0, 8),
    [orders]
  );

  // Latest pending order = most recent non-PAID order
  const latestPending = useMemo(
    () => [...orders]
      .filter((o) => o.paymentStatus !== "PAID")
      .sort((a, b) => +new Date(b.orderTime) - +new Date(a.orderTime))[0],
    [orders]
  );

  const webhookSet = !!settings.openclawWebhookUrl?.trim();

  const handleSend = async (kind: SendKind) => {
    if (!latestPending) return;
    if (!webhookSet) {
      toast.error("Set your OpenClaw Webhook URL in Settings first");
      return;
    }
    setSendState((s) => ({ ...s, [kind]: { sending: true, sentAt: null } }));
    const payload =
      kind === "confirmation"
        ? buildConfirmationPayload(latestPending, settings)
        : buildReminderPayload(latestPending, settings);

    const res = await sendToOpenClaw(settings.openclawWebhookUrl, payload);

    if (res.ok) {
      toast.success("Message sent via OpenClaw ✓");
      setSendState((s) => ({ ...s, [kind]: { sending: false, sentAt: Date.now() } }));
      setTimeout(() => {
        setSendState((s) => ({ ...s, [kind]: { sending: false, sentAt: null } }));
      }, 3000);
    } else {
      toast.error("Failed — check your OpenClaw webhook URL");
      setSendState((s) => ({ ...s, [kind]: { sending: false, sentAt: null } }));
    }
  };

  const anyJustSent =
    sendState.confirmation.sentAt !== null || sendState.reminder.sentAt !== null;

  return (
    <AppLayout>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Namaste! 🙏</h1>
          <p className="text-sm text-muted-foreground">Aaj ka business overview</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={() => refreshOrders()} aria-label="Refresh">
            <RefreshCw className={`h-4 w-4 ${ordersLoading ? "animate-spin" : ""}`} />
          </Button>
          <Button
            onClick={() => setAddOpen(true)}
            className="bg-gradient-saffron text-primary-foreground shadow-warm hover:opacity-95"
            size="lg"
          >
            <Plus className="h-5 w-5 mr-1" /> New Order
          </Button>
        </div>
      </div>

      {ordersError && (
        <Card className="p-4 mb-4 border-destructive/40 bg-destructive/5">
          <p className="text-sm text-destructive font-medium">⚠️ {ordersError}</p>
        </Card>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard label="Orders Today" value={stats.todayCount} icon={<ShoppingBag className="h-5 w-5" />} accent="primary" />
        <StatCard label="Pending Orders" value={stats.pending} icon={<Clock className="h-5 w-5" />} accent="warning" />
        <StatCard label="Revenue Today" value={formatINR(stats.revenue)} icon={<Wallet className="h-5 w-5" />} accent="success" />
        <StatCard label="Overdue Payments" value={stats.overdue} icon={<AlertTriangle className="h-5 w-5" />} accent="destructive" />
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <section className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-display text-lg font-bold flex items-center gap-2">📋 Recent Orders</h2>
            <Link to="/orders" className="text-sm font-medium text-primary hover:underline">View all →</Link>
          </div>
          {ordersLoading && orders.length === 0 ? (
            <Card className="p-12 text-center">
              <div className="h-10 w-10 mx-auto rounded-full border-4 border-primary border-t-transparent animate-spin" />
              <p className="text-sm text-muted-foreground mt-3">Loading orders...</p>
            </Card>
          ) : (
            <OrdersList orders={sortedOrders} onView={setDetail} />
          )}
        </section>

        <aside className="space-y-4">
          <Card className="p-5 shadow-card border-accent/30 bg-gradient-to-br from-accent/5 to-transparent">
            <div className="flex items-center gap-2 mb-3">
              <div className="h-9 w-9 rounded-lg bg-accent text-accent-foreground flex items-center justify-center">
                <MessageCircle className="h-5 w-5" />
              </div>
              <h3 className="font-display font-bold">Quick Reply</h3>
            </div>

            {!webhookSet && (
              <div className="mb-3 rounded-md border border-warning/40 bg-warning/10 px-3 py-2 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 text-warning mt-0.5 shrink-0" />
                <p className="text-xs text-foreground/85">
                  OpenClaw not connected.{" "}
                  <Link to="/settings#openclaw" className="font-semibold text-primary underline">
                    Go to Settings
                  </Link>{" "}
                  to set up.
                </p>
              </div>
            )}

            {latestPending ? (
              <>
                <p className="text-xs text-muted-foreground mb-3">
                  Latest pending order:{" "}
                  <span className="font-semibold text-foreground">{latestPending.orderId}</span>{" "}
                  — {latestPending.customerName} · {formatINR(latestPending.amount)}
                </p>
                <div className="space-y-2">
                  <QuickButton
                    icon={MessageCircle}
                    label="Send confirmation"
                    state={sendState.confirmation}
                    disabled={!webhookSet}
                    onClick={() => handleSend("confirmation")}
                  />
                  <QuickButton
                    icon={BellRing}
                    label="Send payment reminder"
                    state={sendState.reminder}
                    disabled={!webhookSet}
                    onClick={() => handleSend("reminder")}
                  />
                </div>
                {anyJustSent && (
                  <p className="text-xs text-success font-medium mt-3 flex items-center gap-1">
                    <Check className="h-3.5 w-3.5" /> Sent via OpenClaw 🦞
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-muted-foreground">Koi pending order nahi hai abhi.</p>
            )}
          </Card>

          <Card className="p-5 shadow-card border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
            <div className="flex items-center gap-2 mb-2">
              <Cog className="h-5 w-5 text-primary" />
              <h3 className="font-display font-bold">OpenClaw Skill 🦞</h3>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              Apne WhatsApp pe AI assistant install karein. DukanBot uske through customers ko messages bhejega.
            </p>
            <Link to="/openclaw">
              <Button className="w-full bg-gradient-saffron text-primary-foreground shadow-warm hover:opacity-95">
                Setup Skill →
              </Button>
            </Link>
          </Card>
        </aside>
      </div>

      <AddOrderModal open={addOpen} onOpenChange={setAddOpen} />
      <OrderDetailModal order={detail} onOpenChange={(v) => !v && setDetail(null)} />
    </AppLayout>
  );
};

interface QuickButtonProps {
  icon: typeof MessageCircle;
  label: string;
  state: SendState;
  disabled: boolean;
  onClick: () => void;
}

const QuickButton = ({ icon: Icon, label, state, disabled, onClick }: QuickButtonProps) => {
  const justSent = state.sentAt !== null;
  return (
    <Button
      onClick={onClick}
      disabled={disabled || state.sending}
      className={cn(
        "w-full justify-start transition-colors",
        justSent
          ? "bg-success text-success-foreground hover:bg-success"
          : "bg-accent text-accent-foreground hover:bg-accent/90"
      )}
    >
      {state.sending ? (
        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
      ) : justSent ? (
        <Check className="h-4 w-4 mr-2" />
      ) : (
        <Icon className="h-4 w-4 mr-2" />
      )}
      {state.sending ? "Sending..." : justSent ? "Sent ✓" : label}
    </Button>
  );
};

export default Dashboard;
