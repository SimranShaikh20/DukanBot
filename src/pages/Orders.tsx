import { useMemo, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { OrdersList } from "@/components/OrdersList";
import { AddOrderModal } from "@/components/AddOrderModal";
import { OrderDetailModal } from "@/components/OrderDetailModal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import { useStore } from "@/store/StoreProvider";
import { Order } from "@/types/dukan";
import { Plus, Search } from "lucide-react";

const Orders = () => {
  const { orders, ordersLoading, ordersError } = useStore();
  const [addOpen, setAddOpen] = useState(false);
  const [detail, setDetail] = useState<Order | null>(null);
  const [q, setQ] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<string>("ALL");
  const [sort, setSort] = useState<"newest" | "oldest" | "amount">("newest");

  const filtered = useMemo(() => {
    let list = [...orders];
    if (q.trim()) {
      const needle = q.toLowerCase();
      list = list.filter(
        (o) =>
          o.orderId.toLowerCase().includes(needle) ||
          o.customerName.toLowerCase().includes(needle) ||
          o.whatsapp.includes(needle) ||
          o.items.toLowerCase().includes(needle)
      );
    }
    if (paymentFilter !== "ALL") list = list.filter((o) => o.paymentStatus === paymentFilter);
    list.sort((a, b) => {
      if (sort === "newest") return +new Date(b.orderTime) - +new Date(a.orderTime);
      if (sort === "oldest") return +new Date(a.orderTime) - +new Date(b.orderTime);
      return b.amount - a.amount;
    });
    return list;
  }, [orders, q, paymentFilter, sort]);

  return (
    <AppLayout>
      <div className="flex flex-wrap items-end justify-between gap-3 mb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">📦 All Orders</h1>
          <p className="text-sm text-muted-foreground">{filtered.length} orders</p>
        </div>
        <Button onClick={() => setAddOpen(true)} className="bg-gradient-saffron text-primary-foreground shadow-warm hover:opacity-95">
          <Plus className="h-4 w-4 mr-1" /> New Order
        </Button>
      </div>

      {ordersError && (
        <Card className="p-4 mb-4 border-destructive/40 bg-destructive/5">
          <p className="text-sm text-destructive font-medium">⚠️ {ordersError}</p>
        </Card>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mb-5">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, ID, item..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={paymentFilter} onValueChange={setPaymentFilter}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Payments</SelectItem>
            <SelectItem value="PAID">Paid</SelectItem>
            <SelectItem value="PENDING">Pending</SelectItem>
            <SelectItem value="OVERDUE">Overdue</SelectItem>
          </SelectContent>
        </Select>
        <Select value={sort} onValueChange={(v) => setSort(v as typeof sort)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest first</SelectItem>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="amount">Highest amount</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {ordersLoading && orders.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="h-10 w-10 mx-auto rounded-full border-4 border-primary border-t-transparent animate-spin" />
          <p className="text-sm text-muted-foreground mt-3">Loading orders...</p>
        </Card>
      ) : (
        <OrdersList orders={filtered} onView={setDetail} />
      )}

      <AddOrderModal open={addOpen} onOpenChange={setAddOpen} />
      <OrderDetailModal order={detail} onOpenChange={(v) => !v && setDetail(null)} />
    </AppLayout>
  );
};

export default Orders;
