import { Order } from "@/types/dukan";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PaymentBadge } from "./StatusBadges";
import { formatDateTimeIN, formatINR } from "@/lib/format";
import { CheckCheck, Eye, BellRing, Trash2 } from "lucide-react";
import { useStore } from "@/store/StoreProvider";
import { buildReminderMessage, waLink } from "@/lib/messages";
import { toast } from "sonner";

interface Props {
  orders: Order[];
  onView: (o: Order) => void;
  emptyText?: string;
}

export const OrdersList = ({ orders, onView, emptyText }: Props) => {
  const { updateOrderStatus, deleteOrder, settings } = useStore();

  const sendReminder = (o: Order) => {
    const msg = buildReminderMessage(o, settings);
    window.open(waLink(o.whatsapp, msg), "_blank");
    toast.success(`Reminder sent to ${o.customerName}`);
  };

  const handleDelete = async (o: Order) => {
    if (!window.confirm(`Delete order ${o.orderId}?`)) return;
    await deleteOrder(o.id);
    toast.success(`${o.orderId} deleted`);
  };

  if (orders.length === 0) {
    return (
      <Card className="p-10 text-center border-dashed border-2 border-border bg-muted/30">
        <div className="text-5xl mb-3">🪔</div>
        <p className="font-display font-bold text-lg">Koi order nahi hai</p>
        <p className="text-sm text-muted-foreground mt-1">
          {emptyText ?? "Naya order add karein, customers ka intezaar khatam!"}
        </p>
      </Card>
    );
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden lg:block">
        <Card className="overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60">
                <tr className="text-left">
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Items</th>
                  <th className="px-4 py-3 font-semibold text-right">Amount</th>
                  <th className="px-4 py-3 font-semibold">Time</th>
                  <th className="px-4 py-3 font-semibold">Payment</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="border-t border-border hover:bg-secondary/40 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold text-primary">{o.orderId}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{o.customerName}</div>
                      <div className="text-xs text-muted-foreground">{o.whatsapp}</div>
                    </td>
                    <td className="px-4 py-3 max-w-xs truncate" title={o.items}>{o.items}</td>
                    <td className="px-4 py-3 text-right font-display font-bold">{formatINR(o.amount)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground whitespace-nowrap">{formatDateTimeIN(o.orderTime)}</td>
                    <td className="px-4 py-3"><PaymentBadge status={o.paymentStatus} /></td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        {o.paymentStatus !== "PAID" && (
                          <Button size="sm" variant="ghost" className="text-success hover:text-success hover:bg-success/10" onClick={async () => { await updateOrderStatus(o.id, "PAID"); toast.success(`${o.orderId} marked as paid`); }}>
                            <CheckCheck className="h-4 w-4" />
                          </Button>
                        )}
                        <Button size="sm" variant="ghost" className="text-accent hover:text-accent hover:bg-accent/10" onClick={() => sendReminder(o)}>
                          <BellRing className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => onView(o)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(o)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Mobile/tablet cards */}
      <div className="lg:hidden space-y-3">
        {orders.map((o) => (
          <Card key={o.id} className="p-4 shadow-card animate-fade-in">
            <div className="flex justify-between items-start gap-3 mb-2">
              <div>
                <div className="font-mono text-xs font-bold text-primary">{o.orderId}</div>
                <div className="font-display font-bold text-base">{o.customerName}</div>
                <div className="text-xs text-muted-foreground">{o.whatsapp}</div>
              </div>
              <div className="text-right shrink-0">
                <div className="font-display font-bold text-lg text-primary">{formatINR(o.amount)}</div>
                <div className="text-[11px] text-muted-foreground">{formatDateTimeIN(o.orderTime)}</div>
              </div>
            </div>
            <p className="text-sm text-foreground/80 mb-3 line-clamp-2">{o.items}</p>
            <div className="flex flex-wrap gap-2 mb-3">
              <PaymentBadge status={o.paymentStatus} />
            </div>
            <div className="flex flex-wrap gap-2">
              {o.paymentStatus !== "PAID" && (
                <Button size="sm" variant="outline" className="flex-1 min-w-[110px] border-success/40 text-success hover:bg-success hover:text-success-foreground" onClick={async () => { await updateOrderStatus(o.id, "PAID"); toast.success(`${o.orderId} marked as paid`); }}>
                  <CheckCheck className="h-4 w-4 mr-1" /> Paid
                </Button>
              )}
              <Button size="sm" variant="outline" className="flex-1 min-w-[110px] border-accent/40 text-accent hover:bg-accent hover:text-accent-foreground" onClick={() => sendReminder(o)}>
                <BellRing className="h-4 w-4 mr-1" /> Remind
              </Button>
              <Button size="sm" className="flex-1 min-w-[110px]" onClick={() => onView(o)}>
                <Eye className="h-4 w-4 mr-1" /> Details
              </Button>
              <Button size="sm" variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleDelete(o)}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
};
