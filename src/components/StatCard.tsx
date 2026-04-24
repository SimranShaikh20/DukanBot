import { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface Props {
  label: string;
  value: ReactNode;
  icon: ReactNode;
  accent?: "primary" | "warning" | "success" | "destructive";
}

const accentMap = {
  primary: "from-primary/10 to-primary/5 text-primary",
  warning: "from-warning/15 to-warning/5 text-warning",
  success: "from-success/15 to-success/5 text-success",
  destructive: "from-destructive/15 to-destructive/5 text-destructive",
} as const;

export const StatCard = ({ label, value, icon, accent = "primary" }: Props) => (
  <Card className="relative overflow-hidden border-border/60 shadow-card animate-fade-in">
    <div className={cn("absolute inset-0 bg-gradient-to-br opacity-100", accentMap[accent])} />
    <div className="relative p-4 sm:p-5 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs sm:text-sm font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
        <p className="mt-1 text-2xl sm:text-3xl font-display font-bold text-foreground truncate">{value}</p>
      </div>
      <div className={cn("shrink-0 h-10 w-10 sm:h-12 sm:w-12 rounded-xl bg-card flex items-center justify-center shadow-card", accentMap[accent])}>
        {icon}
      </div>
    </div>
  </Card>
);
