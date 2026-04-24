import { AppLayout } from "@/components/AppLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { skillMarkdown } from "@/lib/skill";
import { sendToOpenClaw } from "@/lib/openclaw";
import { useStore } from "@/store/StoreProvider";
import { Copy, Download, Cog, Terminal, Zap, Link2, CheckCircle2, Loader2, Plug } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import { Link } from "react-router-dom";

const installSteps = [
  {
    title: "Install Node.js",
    body: (
      <>
        Download and install Node.js (LTS version) from{" "}
        <a href="https://nodejs.org" target="_blank" rel="noopener noreferrer" className="text-primary underline font-medium">
          nodejs.org
        </a>
        .
      </>
    ),
  },
  {
    title: "Install OpenClaw globally",
    code: "npm install -g openclaw@latest",
  },
  {
    title: "Run the OpenClaw onboarding",
    code: "openclaw onboard --install-daemon",
  },
  {
    title: "Choose your AI model",
    body: (
      <>
        When prompted for a model, use:
        <code className="block mt-2 bg-foreground text-background px-3 py-2 rounded font-mono text-xs">
          groq/llama-3.3-70b-versatile
        </code>
      </>
    ),
  },
  {
    title: "Connect your WhatsApp channel inside OpenClaw",
    body: "Follow the OpenClaw CLI prompts to scan the WhatsApp QR code.",
  },
];

const DEFAULT_WEBHOOK = "http://localhost:18789/webhook";

const OpenClaw = () => {
  const { settings } = useStore();
  const [testing, setTesting] = useState(false);

  const webhook = settings.openclawWebhookUrl?.trim() || DEFAULT_WEBHOOK;

  const copyMd = async () => {
    try {
      await navigator.clipboard.writeText(skillMarkdown);
      toast.success("SKILL.md copied!");
    } catch {
      toast.error("Could not copy. Select and copy manually.");
    }
  };

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} copied!`);
    } catch {
      toast.error("Could not copy");
    }
  };

  const download = () => {
    const blob = new Blob([skillMarkdown], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "SKILL.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("SKILL.md downloaded!");
  };

  const onTest = async () => {
    if (!settings.openclawWebhookUrl?.trim()) {
      toast.error("Save your webhook URL in Settings first");
      return;
    }
    setTesting(true);
    const res = await sendToOpenClaw(settings.openclawWebhookUrl, {
      message: "DukanBot test connection ✓",
      to: settings.storeWhatsapp || "+910000000000",
      type: "test",
      order_id: "TEST",
    });
    setTesting(false);
    if (res.ok) toast.success("OpenClaw is reachable! ✓");
    else if (res.outcome === "blocked_local")
      toast.warning(
        "Browser can't reach localhost from this hosted preview. Test from your own machine to verify.",
        { duration: 8000 }
      );
    else toast.error(`Test failed: ${res.error}`);
  };

  return (
    <AppLayout>
      <div className="mb-6 flex items-center gap-3">
        <div className="h-11 w-11 rounded-xl bg-gradient-whatsapp text-accent-foreground flex items-center justify-center shadow-float">
          <Cog className="h-5 w-5" />
        </div>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold">🦞 OpenClaw Setup</h1>
          <p className="text-sm text-muted-foreground">Install the local AI daemon that powers DukanBot's WhatsApp messages</p>
        </div>
      </div>

      <div className="space-y-5">
        {/* Section A — What is OpenClaw */}
        <Card className="p-5 sm:p-6 shadow-card border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="h-5 w-5 text-primary" />
            <h2 className="font-display font-bold text-lg">What is OpenClaw?</h2>
          </div>
          <p className="text-sm text-foreground/85 leading-relaxed">
            <strong>OpenClaw</strong> is a free, open-source personal AI assistant that runs on your device and connects to WhatsApp.
            DukanBot uses OpenClaw to automatically send order confirmations and payment reminders to your customers.
          </p>
        </Card>

        {/* Section B — Install OpenClaw */}
        <Card className="p-5 sm:p-6 shadow-card">
          <div className="flex items-center gap-2 mb-4">
            <Terminal className="h-5 w-5 text-primary" />
            <h2 className="font-display font-bold text-lg">Install OpenClaw</h2>
          </div>
          <ol className="space-y-4">
            {installSteps.map((s, i) => (
              <li key={i} className="flex gap-3">
                <span className="shrink-0 h-7 w-7 rounded-full bg-gradient-saffron text-primary-foreground text-xs font-bold flex items-center justify-center shadow-warm">
                  {i + 1}
                </span>
                <div className="flex-1 pt-0.5">
                  <div className="font-semibold text-foreground">{s.title}</div>
                  {s.body && <div className="text-sm text-muted-foreground mt-1">{s.body}</div>}
                  {s.code && (
                    <div className="mt-2 flex items-center gap-2">
                      <code className="flex-1 bg-foreground text-background px-3 py-2 rounded font-mono text-xs sm:text-sm overflow-x-auto">
                        {s.code}
                      </code>
                      <Button size="icon" variant="outline" onClick={() => copy(s.code!, "Command")} aria-label="Copy">
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            ))}
          </ol>
        </Card>

        {/* Section C — Install the DukanBot Skill */}
        <Card className="p-5 sm:p-6 shadow-card">
          <div className="flex items-center justify-between mb-3 gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <Cog className="h-5 w-5 text-primary" />
              <h2 className="font-display font-bold text-lg">Install the DukanBot Skill</h2>
            </div>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={copyMd}>
                <Copy className="h-4 w-4 mr-1" /> Copy SKILL.md
              </Button>
              <Button size="sm" onClick={download} className="bg-gradient-saffron text-primary-foreground shadow-warm hover:opacity-95">
                <Download className="h-4 w-4 mr-1" /> Download SKILL.md
              </Button>
            </div>
          </div>

          <p className="text-sm text-muted-foreground mb-3">
            After installing OpenClaw, create the skill folder and save the file inside it:
          </p>

          <div className="flex items-center gap-2 mb-4">
            <code className="flex-1 bg-foreground text-background px-3 py-2 rounded font-mono text-xs sm:text-sm overflow-x-auto">
              mkdir -p ~/.openclaw/workspace/skills/dukanbot
            </code>
            <Button size="icon" variant="outline" onClick={() => copy("mkdir -p ~/.openclaw/workspace/skills/dukanbot", "Command")} aria-label="Copy">
              <Copy className="h-4 w-4" />
            </Button>
          </div>

          <p className="text-xs text-muted-foreground mb-2">
            Then save <code className="bg-secondary px-1 rounded">SKILL.md</code> inside that folder.
          </p>

          <pre className="text-xs sm:text-sm bg-foreground text-background rounded-lg p-4 overflow-x-auto font-mono leading-relaxed max-h-[50vh]">
            <code>{skillMarkdown}</code>
          </pre>
        </Card>

        {/* Section D — Webhook URL */}
        <Card className="p-5 sm:p-6 shadow-card">
          <div className="flex items-center gap-2 mb-3">
            <Link2 className="h-5 w-5 text-primary" />
            <h2 className="font-display font-bold text-lg">Get Your Webhook URL</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-3">
            Once OpenClaw is running locally, your webhook URL is:
          </p>
          <div className="flex items-center gap-2 mb-3">
            <Input readOnly value={DEFAULT_WEBHOOK} className="font-mono text-sm bg-secondary" />
            <Button size="icon" variant="outline" onClick={() => copy(DEFAULT_WEBHOOK, "Webhook URL")} aria-label="Copy URL">
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            Paste this URL into <Link to="/settings#openclaw" className="text-primary underline font-medium">Settings → OpenClaw Webhook URL</Link>.
          </p>
        </Card>

        {/* Section E — Test Connection */}
        <Card className="p-5 sm:p-6 shadow-card border-accent/30 bg-gradient-to-br from-accent/5 to-transparent">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="h-5 w-5 text-accent" />
            <h2 className="font-display font-bold text-lg">Test Connection</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-2">Currently saved webhook:</p>
          <code className="block bg-foreground text-background px-3 py-2 rounded font-mono text-xs sm:text-sm mb-3 overflow-x-auto">
            {settings.openclawWebhookUrl?.trim() || "(not set — configure in Settings)"}
          </code>
          <Button onClick={onTest} disabled={testing} className="bg-gradient-whatsapp text-accent-foreground shadow-float hover:opacity-95">
            {testing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Plug className="h-4 w-4 mr-2" />}
            {testing ? "Testing..." : "Test Connection"}
          </Button>
        </Card>
      </div>
    </AppLayout>
  );
};

export default OpenClaw;
