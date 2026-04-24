import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { PaymentStatus } from "@/types/dukan";

export const PaymentBadge = ({ status }: { status: PaymentStatus }) => {
  const map: Record<PaymentStatus, string> = {
    PAID: "bg-success text-success-foreground hover:bg-success",
    PENDING: "bg-warning text-warning-foreground hover:bg-warning",
    OVERDUE: "bg-destructive text-destructive-foreground hover:bg-destructive",
  };
  return <Badge className={cn("font-semibold tracking-wide", map[status])}>{status}</Badge>;
};
