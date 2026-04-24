import { Link, useLocation, useNavigate } from "react-router-dom";
import { LayoutDashboard, ShoppingBag, BellRing, Settings, LogOut, Cog } from "lucide-react";
import { cn } from "@/lib/utils";
import { useStore } from "@/store/StoreProvider";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

const tabs = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/orders", label: "Orders", icon: ShoppingBag },
  { to: "/reminders", label: "Reminders", icon: BellRing },
  { to: "/settings", label: "Settings", icon: Settings },
];

export const Header = () => {
  const { signOut, settings, user } = useStore();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const subtitle = settings.storeName || user?.email || "";
  const openclawConnected = !!settings.openclawWebhookUrl?.trim();

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-md">
      <div className="container mx-auto flex items-center justify-between gap-4 py-3">
        <Link to="/" className="flex items-center gap-2 group">
          <span className="text-2xl sm:text-3xl group-hover:scale-110 transition-transform">🏪</span>
          <div className="leading-tight">
            <h1 className="font-display text-lg sm:text-xl font-bold bg-gradient-saffron bg-clip-text text-transparent">
              DukanBot
            </h1>
            <p className="text-[10px] sm:text-xs text-muted-foreground -mt-0.5 hidden sm:block truncate max-w-[180px]">
              {subtitle}
            </p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {tabs.map((t) => {
            const active = pathname === t.to;
            const Icon = t.icon;
            return (
              <Link
                key={t.to}
                to={t.to}
                className={cn(
                  "px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors",
                  active
                    ? "bg-primary text-primary-foreground shadow-warm"
                    : "text-foreground/70 hover:text-foreground hover:bg-secondary"
                )}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </Link>
            );
          })}
          <Link
            to="/openclaw"
            className={cn(
              "ml-1 px-3 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-colors",
              pathname === "/openclaw"
                ? "bg-accent text-accent-foreground shadow-float"
                : "text-foreground/70 hover:text-foreground hover:bg-secondary"
            )}
          >
            <Cog className="h-4 w-4" />
            OpenClaw 🦞
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <Link
                to="/settings#openclaw"
                className="flex items-center gap-1.5 px-2 py-1.5 rounded-md hover:bg-secondary transition-colors"
                aria-label="OpenClaw status"
              >
                <span
                  className={cn(
                    "h-2.5 w-2.5 rounded-full ring-2 ring-offset-1 ring-offset-background transition-colors",
                    openclawConnected
                      ? "bg-success ring-success/40 animate-pulse"
                      : "bg-destructive ring-destructive/40"
                  )}
                />
                <span className="text-xs font-medium hidden sm:inline text-muted-foreground">
                  OpenClaw
                </span>
              </Link>
            </TooltipTrigger>
            <TooltipContent>
              {openclawConnected
                ? "OpenClaw webhook connected"
                : "OpenClaw webhook not set — click to configure"}
            </TooltipContent>
          </Tooltip>

          <Button
            variant="ghost"
            size="sm"
            onClick={async () => {
              await signOut();
              navigate("/login");
            }}
            className="text-muted-foreground hover:text-destructive"
          >
            <LogOut className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
      <div className="decorative-border" />
    </header>
  );
};

