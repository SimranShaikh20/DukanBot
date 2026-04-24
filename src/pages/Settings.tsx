import { useEffect, useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { useStore } from "@/store/StoreProvider";
import { toast } from "sonner";
import { Settings as SettingsIcon, Save, Cog, Loader2, Plug } from "lucide-react";
import { sendToOpenClaw } from "@/lib/openclaw";

const SettingsPage = () => {
  const { settings, saveSettings, settingsLoading, user } = useStore();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  // Scroll to OpenClaw section when arriving via #openclaw hash
  useEffect(() => {
    if (window.location.hash === "#openclaw") {
      setTimeout(() => {
        document.getElementById("openclaw")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    }
  }, []);

  const onSave = async () => {
    setSaving(true);
    const { error } = await saveSettings(form);
    setSaving(false);
    if (error) {
      toast.error(error);
    } else {
      toast.success("Settings saved! 🙏");
    }
  };

  const onTestConnection = async () => {
    if (!form.openclawWebhookUrl?.trim()) {
      toast.error("Please enter and save the webhook URL first");
      return;
    }
    setTesting(true);
    const res = await sendToOpenClaw(form.openclawWebhookUrl, {
      message: "DukanBot test connection ✓",
      to: form.storeWhatsapp || "+910000000000",
      type: "test",
      order_id: "TEST",
    });
    setTesting(false);
    if (res.ok) {
      toast.success("OpenClaw webhook is reachable! ✓");
    } else if (res.outcome === "blocked_local") {
      toast.warning(
        "Browser can't test localhost from this hosted preview (mixed-content). It will work on your own machine.",
        { duration: 8000 }
      );
    } else {
      toast.error(`Test failed: ${res.error}`);
    }
  };

  return (
    <AppLayout>
      <div className="mb-5 flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-gradient-saffron text-primary-foreground flex items-center justify-center shadow-warm">
          <SettingsIcon className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">Store Settings</h1>
          <p className="text-sm text-muted-foreground">
            {user?.email ? `Logged in as ${user.email}` : "Apni dukan ki details update karein"}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Card className="p-5 sm:p-6 shadow-card space-y-4">
            <h2 className="font-display font-bold text-lg">🏪 Store Info</h2>

            {settingsLoading && (
              <p className="text-sm text-muted-foreground">Loading settings...</p>
            )}

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="storeName">Store Name</Label>
                <Input id="storeName" value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} placeholder="Sharma Kirana Store" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="ownerName">Owner Name</Label>
                <Input id="ownerName" value={form.ownerName} onChange={(e) => setForm({ ...form, ownerName: e.target.value })} placeholder="Ramesh Sharma" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="storeWa">Store WhatsApp Number</Label>
                <Input
                  id="storeWa"
                  value={form.storeWhatsapp}
                  onChange={(e) => setForm({ ...form, storeWhatsapp: e.target.value })}
                  placeholder="+919999988888"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="upi">UPI ID</Label>
                <Input
                  id="upi"
                  value={form.upiId}
                  onChange={(e) => setForm({ ...form, upiId: e.target.value })}
                  placeholder="yourname@okicici"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="reminder">Auto-reminder Timing</Label>
              <Select value={form.reminderTiming} onValueChange={(v) => setForm({ ...form, reminderTiming: v as typeof form.reminderTiming })}>
                <SelectTrigger id="reminder"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1_day_before">1 day before due date</SelectItem>
                  <SelectItem value="on_due_date">On due date</SelectItem>
                  <SelectItem value="1_day_after">1 day after due date</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </Card>

          <Card id="openclaw" className="p-5 sm:p-6 shadow-card space-y-4 border-accent/30 bg-gradient-to-br from-accent/5 to-transparent scroll-mt-24">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 rounded-lg bg-gradient-whatsapp text-accent-foreground flex items-center justify-center">
                <Cog className="h-5 w-5" />
              </div>
              <h2 className="font-display font-bold text-lg">🦞 OpenClaw Integration</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              Connect your local OpenClaw daemon so DukanBot can send WhatsApp messages automatically.
              See the <a href="/openclaw" className="text-primary underline font-medium">OpenClaw Setup</a> page for installation steps.
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="webhook">OpenClaw Webhook URL</Label>
              <Input
                id="webhook"
                value={form.openclawWebhookUrl}
                onChange={(e) => setForm({ ...form, openclawWebhookUrl: e.target.value })}
                placeholder="http://localhost:18789/webhook"
              />
              <p className="text-xs text-muted-foreground">
                The URL exposed by your OpenClaw daemon. Default is <code className="bg-secondary px-1 rounded">http://localhost:18789/webhook</code>.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button onClick={onSave} disabled={saving} className="bg-gradient-saffron text-primary-foreground shadow-warm hover:opacity-95">
                {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}
                {saving ? "Saving..." : "Save Settings"}
              </Button>
              <Button onClick={onTestConnection} disabled={testing} variant="outline">
                {testing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plug className="h-4 w-4 mr-2" />}
                {testing ? "Testing..." : "Test Connection"}
              </Button>
            </div>
          </Card>
        </div>

        <Card className="p-5 sm:p-6 shadow-card bg-gradient-to-br from-accent/5 to-transparent border-accent/30 h-fit">
          <h3 className="font-display font-bold text-base mb-2">💡 Tip</h3>
          <p className="text-sm text-muted-foreground mb-3">
            Apna UPI ID set karein taaki payment reminders mein automatic add ho jaye. Customers ko paise bhejna asaan ho jata hai.
          </p>
          <div className="decorative-border my-3" />
          <h3 className="font-display font-bold text-base mb-2">🦞 Next Step</h3>
          <p className="text-sm text-muted-foreground">
            Visit the OpenClaw Setup page to install the local AI daemon and grab your webhook URL.
          </p>
        </Card>
      </div>
    </AppLayout>
  );
};

export default SettingsPage;
