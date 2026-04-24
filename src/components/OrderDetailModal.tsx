import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Order } from "@/types/dukan";
import { useStore } from "@/store/StoreProvider";
import { buildConfirmationPayload, sendToOpenClaw } from "@/lib/openclaw";
import { Send, CheckCheck, AlertTriangle, Trash2, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { formatDateTimeIN, formatDateIN, formatINR } from "@/lib/format";
import { PaymentBadge } from "./StatusBadges";
import { useState } from "react";
import { Link } from "react-router-dom";

interface Props {
  order: Order | null;
  onOpenChange: (v: boolean) => void;
}

export const OrderDetailModal = ({ order, onOpenChange }: Props) => {
  const { updateOrderStatus, deleteOrder, settings } = useStore();
  const [sending, setSending] = useState(false);

  if (!order) return null;

  const webhookSet = !!settings.openclawWebhookUrl?.trim();
  const payload = buildConfirmationPayload(order, settings);

  const onSend = async () => {
    if (!webhookSet) {
      toast.error("Set your OpenClaw Webhook URL in Settings first");
      return;
    }
    setSending(true);
    const res = await sendToOpenClaw(settings.openclawWebhookUrl, payload);
    setSending(false);
    if (res.ok) toast.success("Message sent via OpenClaw ✓");
    else toast.error("Failed — check your OpenClaw webhook URL");
  };

  return (
    <Dialog open={!!order} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <span>📦</span> {order.orderId}
          </DialogTitle>
        </DialogHeader>

        <div className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <p className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">Customer</p>
            <p className="font-semibold">{order.customerName}</p>
            <p className="text-sm text-muted-foreground">{order.whatsapp}</p>
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">Status</p>
            <div className="flex flex-wrap gap-2">
              <PaymentBadge status={order.paymentStatus} />
            </div>
          </div>
          <div className="sm:col-span-2 space-y-2">
            <p className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">Items</p>
            <p className="text-sm bg-secondary rounded-md p-3">{order.items}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">Total</p>
            <p className="text-2xl font-display font-bold text-primary">{formatINR(order.amount)}</p>
          </div>
          <div className="space-y-1">
            <p className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">Order Time</p>
            <p className="text-sm">{formatDateTimeIN(order.orderTime)}</p>
            <p className="text-xs text-muted-foreground">Due: {formatDateIN(order.paymentDue)}</p>
          </div>
          {order.notes && (
            <div className="sm:col-span-2 space-y-1">
              <p className="text-xs uppercase font-semibold tracking-wide text-muted-foreground">Notes</p>
              <p className="text-sm italic text-muted-foreground">{order.notes}</p>
            </div>
          )}
        </div>

        <div className="mt-2">
          <p className="text-xs uppercase font-semibold tracking-wide text-muted-foreground mb-2">
            OpenClaw Message Preview
          </p>
          <pre className="whitespace-pre-wrap text-sm bg-gradient-to-br from-accent/10 to-accent/5 border border-accent/20 rounded-lg p-4 font-sans leading-relaxed">
            {payload.message}
          </pre>
        </div>

        {!webhookSet && (
          <div className="rounded-md border border-warning/40 bg-warning/10 px-3 py-2 flex items-start gap-2">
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

        <div className="flex flex-wrap gap-2 pt-2">
          <Button
            onClick={onSend}
            disabled={sending || !webhookSet}
            className="bg-gradient-whatsapp text-accent-foreground shadow-float hover:opacity-95"
          >
            {sending ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
            {sending ? "Sending..." : "Send confirmation via OpenClaw"}
          </Button>
          {order.paymentStatus !== "PAID" && (
            <Button
              variant="secondary"
              onClick={async () => {
                await updateOrderStatus(order.id, "PAID");
                toast.success(`${order.orderId} marked as paid 🎉`);
              }}
            >
              <CheckCheck className="h-4 w-4 mr-2" /> Mark Paid
            </Button>
          )}
          {order.paymentStatus !== "OVERDUE" && order.paymentStatus !== "PAID" && (
            <Button
              variant="outline"
              className="border-destructive/40 text-destructive hover:bg-destructive hover:text-destructive-foreground"
              onClick={async () => {
                await updateOrderStatus(order.id, "OVERDUE");
                toast.success(`${order.orderId} marked overdue`);
              }}
            >
              <AlertTriangle className="h-4 w-4 mr-2" /> Mark Overdue
            </Button>
          )}
          <Button
            variant="ghost"
            className="text-destructive hover:bg-destructive/10 hover:text-destructive ml-auto"
            onClick={async () => {
              if (!window.confirm(`Delete order ${order.orderId}?`)) return;
              await deleteOrder(order.id);
              toast.success(`${order.orderId} deleted`);
              onOpenChange(false);
            }}
          >
            <Trash2 className="h-4 w-4 mr-2" /> Delete
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
