import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Order, PaymentStatus, Settings } from "@/types/dukan";
import { isOverdue } from "@/lib/format";

const defaultSettings: Settings = {
  storeName: "",
  ownerName: "",
  storeWhatsapp: "",
  upiId: "",
  reminderTiming: "on_due_date",
  openclawWebhookUrl: "",
};

interface OrderInput {
  customerName: string;
  whatsapp: string;
  items: string;
  amount: number;
  paymentDue: string; // ISO
  notes?: string;
}

interface StoreCtx {
  user: User | null;
  session: Session | null;
  authLoading: boolean;

  orders: Order[];
  ordersLoading: boolean;
  ordersError: string | null;
  refreshOrders: () => Promise<void>;

  settings: Settings;
  settingsLoading: boolean;

  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (email: string, password: string) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;

  addOrder: (o: OrderInput) => Promise<Order | null>;
  updateOrderStatus: (id: string, status: PaymentStatus) => Promise<void>;
  deleteOrder: (id: string) => Promise<void>;

  saveSettings: (s: Settings) => Promise<{ error: string | null }>;
}

const Ctx = createContext<StoreCtx | null>(null);

const rowToOrder = (r: any): Order => {
  const dueIso = r.payment_due
    ? new Date(`${r.payment_due}T23:59:59`).toISOString()
    : r.created_at;
  let status: PaymentStatus = r.status as PaymentStatus;
  // Auto-flip PENDING -> OVERDUE for display when due date has passed
  if (status === "PENDING" && r.payment_due && isOverdue(dueIso)) {
    status = "OVERDUE";
  }
  return {
    id: r.id,
    orderId: r.order_id,
    customerName: r.customer_name,
    whatsapp: r.customer_phone,
    items: r.items,
    amount: r.amount,
    orderTime: r.created_at,
    paymentDue: dueIso,
    paymentStatus: status,
    notes: r.notes ?? undefined,
  };
};

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  const [orders, setOrders] = useState<Order[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);

  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [settingsLoading, setSettingsLoading] = useState(false);

  // ---------- Auth bootstrap ----------
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      setUser(s?.user ?? null);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setAuthLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // ---------- Data loaders ----------
  const refreshOrders = useCallback(async () => {
    if (!user) {
      setOrders([]);
      return;
    }
    setOrdersLoading(true);
    setOrdersError(null);
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    if (error) {
      setOrdersError(error.message);
      setOrders([]);
    } else {
      setOrders((data ?? []).map(rowToOrder));
    }
    setOrdersLoading(false);
  }, [user]);

  const refreshSettings = useCallback(async () => {
    if (!user) {
      setSettings(defaultSettings);
      return;
    }
    setSettingsLoading(true);
    const { data, error } = await supabase
      .from("store_settings")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();
    if (!error && data) {
      setSettings({
        storeName: data.store_name ?? "",
        ownerName: data.owner_name ?? "",
        storeWhatsapp: data.whatsapp_number ?? "",
        upiId: data.upi_id ?? "",
        reminderTiming:
          (data.reminder_timing as Settings["reminderTiming"]) ?? "on_due_date",
        openclawWebhookUrl: (data as { openclaw_webhook_url?: string }).openclaw_webhook_url ?? "",
      });
    } else {
      setSettings(defaultSettings);
    }
    setSettingsLoading(false);
  }, [user]);

  useEffect(() => {
    refreshOrders();
    refreshSettings();
  }, [refreshOrders, refreshSettings]);

  // ---------- Auth actions ----------
  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error: error?.message ?? null };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const redirectUrl = `${window.location.origin}/`;
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: redirectUrl },
    });
    return { error: error?.message ?? null };
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setOrders([]);
    setSettings(defaultSettings);
  }, []);

  // ---------- Order CRUD ----------
  const addOrder = useCallback(
    async (o: OrderInput): Promise<Order | null> => {
      if (!user) return null;
      const dueDate = o.paymentDue ? o.paymentDue.slice(0, 10) : null;
      const { data, error } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          order_id: "", // generated by trigger
          customer_name: o.customerName,
          customer_phone: o.whatsapp,
          items: o.items,
          amount: Math.round(o.amount),
          payment_due: dueDate,
          notes: o.notes ?? null,
          status: "PENDING",
        })
        .select()
        .single();
      if (error || !data) {
        setOrdersError(error?.message ?? "Failed to add order");
        return null;
      }
      const newOrder = rowToOrder(data);
      setOrders((prev) => [newOrder, ...prev]);
      return newOrder;
    },
    [user]
  );

  const updateOrderStatus = useCallback(
    async (id: string, status: PaymentStatus) => {
      if (!user) return;
      const { error } = await supabase
        .from("orders")
        .update({ status })
        .eq("id", id)
        .eq("user_id", user.id);
      if (error) {
        setOrdersError(error.message);
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === id ? { ...o, paymentStatus: status } : o))
      );
    },
    [user]
  );

  const deleteOrder = useCallback(
    async (id: string) => {
      if (!user) return;
      const { error } = await supabase
        .from("orders")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id);
      if (error) {
        setOrdersError(error.message);
        return;
      }
      setOrders((prev) => prev.filter((o) => o.id !== id));
    },
    [user]
  );

  // ---------- Settings ----------
  const saveSettings = useCallback(
    async (s: Settings) => {
      if (!user) return { error: "Not authenticated" };
      const { error } = await supabase.from("store_settings").upsert(
        {
          user_id: user.id,
          store_name: s.storeName,
          owner_name: s.ownerName,
          whatsapp_number: s.storeWhatsapp,
          upi_id: s.upiId,
          reminder_timing: s.reminderTiming,
          openclaw_webhook_url: s.openclawWebhookUrl,
          updated_at: new Date().toISOString(),
        } as never,
        { onConflict: "user_id" }
      );
      if (error) return { error: error.message };
      setSettings(s);
      return { error: null };
    },
    [user]
  );

  const value = useMemo<StoreCtx>(
    () => ({
      user,
      session,
      authLoading,
      orders,
      ordersLoading,
      ordersError,
      refreshOrders,
      settings,
      settingsLoading,
      signIn,
      signUp,
      signOut,
      addOrder,
      updateOrderStatus,
      deleteOrder,
      saveSettings,
    }),
    [
      user,
      session,
      authLoading,
      orders,
      ordersLoading,
      ordersError,
      refreshOrders,
      settings,
      settingsLoading,
      signIn,
      signUp,
      signOut,
      addOrder,
      updateOrderStatus,
      deleteOrder,
      saveSettings,
    ]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export const useStore = (): StoreCtx => {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be inside StoreProvider");
  return v;
};
