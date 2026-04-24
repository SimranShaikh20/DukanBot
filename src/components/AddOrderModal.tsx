import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useStore } from "@/store/StoreProvider";
import { toDateInputValue } from "@/lib/format";
import { buildConfirmationMessage, waLink } from "@/lib/messages";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}

const todayPlus = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toDateInputValue(d.toISOString());
};

export const AddOrderModal = ({ open, onOpenChange }: Props) => {
  const { addOrder } = useStore();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [items, setItems] = useState("");
  const [amount, setAmount] = useState<string>("");
  const [due, setDue] = useState<string>(todayPlus(2));
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const reset = () => {
    setName(""); setPhone(""); setItems(""); setAmount("");
    setDue(todayPlus(2)); setNotes("");
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(amount);
    if (!name.trim() || !phone.trim() || !items.trim() || !Number.isFinite(amt) || amt <= 0) {
      toast.error("Please fill all required fields with valid values.");
      return;
    }
    const cleaned = phone.replace(/\D/g, "");
    if (cleaned.length < 10) {
      toast.error("Enter a valid 10-digit WhatsApp number.");
      return;
    }
    setSubmitting(true);
    const wa = `+91${cleaned.slice(-10)}`;
    const dueIso = new Date(`${due}T23:59:59`).toISOString();
    const order = await addOrder({
      customerName: name.trim(),
      whatsapp: wa,
      items: items.trim(),
      amount: amt,
      paymentDue: dueIso,
      notes: notes.trim() || undefined,
    });
    setSubmitting(false);
    if (!order) {
      toast.error("Could not save order. Try again.");
      return;
    }
    toast.success(`Order ${order.orderId} added! Opening WhatsApp...`, { duration: 3000 });
    const msg = buildConfirmationMessage(order);
    window.open(waLink(order.whatsapp, msg), "_blank");
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) reset(); onOpenChange(v); }}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-xl flex items-center gap-2">
            <span>🛒</span> New Order
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name">Customer Name *</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ramesh Sharma" required />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone">WhatsApp Number *</Label>
            <div className="flex">
              <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-input bg-muted text-sm font-medium text-muted-foreground">
                +91
              </span>
              <Input
                id="phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                placeholder="9876543210"
                inputMode="numeric"
                className="rounded-l-none"
                required
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="items">Items *</Label>
            <Textarea
              id="items"
              value={items}
              onChange={(e) => setItems(e.target.value)}
              placeholder="2x Amul Milk ₹60, 1x Bread ₹25, 6x Eggs ₹54"
              rows={3}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="amount">Total Amount (₹) *</Label>
              <Input
                id="amount"
                type="number"
                min={1}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="139"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="due">Payment Due Date *</Label>
              <Input id="due" type="date" value={due} onChange={(e) => setDue(e.target.value)} required />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="notes">Order Notes (optional)</Label>
            <Textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} placeholder="Deliver before 6pm" />
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={submitting} className="bg-gradient-saffron text-primary-foreground shadow-warm hover:opacity-95">
              {submitting ? "Saving..." : "Add Order & Notify Customer"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
