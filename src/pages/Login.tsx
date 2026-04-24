import { useEffect, useState, FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useStore } from "@/store/StoreProvider";
import { toast } from "sonner";

const Login = () => {
  const { signIn, signUp, session, authLoading } = useStore();
  const navigate = useNavigate();
  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!authLoading && session) {
      navigate("/", { replace: true });
    }
  }, [session, authLoading, navigate]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Email aur password dono required hain");
      return;
    }
    if (tab === "signup" && password.length < 6) {
      toast.error("Password kam se kam 6 characters ka hona chahiye");
      return;
    }
    setSubmitting(true);
    const { error } =
      tab === "signin"
        ? await signIn(email.trim(), password)
        : await signUp(email.trim(), password);
    setSubmitting(false);

    if (error) {
      toast.error(error);
      return;
    }
    if (tab === "signup") {
      toast.success("Account ban gaya! 🎉 Swagat hai!");
    } else {
      toast.success(`Swagat hai, ${email.split("@")[0]}! 🙏`);
    }
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen indian-pattern flex items-center justify-center p-4">
      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-6">
          <div className="text-6xl mb-2">🏪</div>
          <h1 className="font-display text-4xl font-extrabold bg-gradient-saffron bg-clip-text text-transparent">
            DukanBot
          </h1>
          <p className="text-muted-foreground mt-1 italic">Aapki dukan ka AI assistant</p>
        </div>

        <Card className="p-6 sm:p-8 shadow-warm border-primary/20">
          <div className="decorative-border mb-6" />

          <Tabs value={tab} onValueChange={(v) => setTab(v as "signin" | "signup")}>
            <TabsList className="grid grid-cols-2 w-full mb-5">
              <TabsTrigger value="signin">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin" className="mt-0">
              <h2 className="font-display text-xl font-bold mb-1">Login karein</h2>
              <p className="text-sm text-muted-foreground mb-5">
                Apne dukan ka dashboard access karein
              </p>
            </TabsContent>
            <TabsContent value="signup" className="mt-0">
              <h2 className="font-display text-xl font-bold mb-1">Naya account banayein</h2>
              <p className="text-sm text-muted-foreground mb-5">
                Apni dukan ko digital banayein — free!
              </p>
            </TabsContent>

            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="dukan@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete={tab === "signin" ? "current-password" : "new-password"}
                  minLength={6}
                  required
                />
                {tab === "signup" && (
                  <p className="text-[11px] text-muted-foreground">Minimum 6 characters</p>
                )}
              </div>
              <Button
                type="submit"
                disabled={submitting}
                className="w-full bg-gradient-saffron text-primary-foreground shadow-warm hover:opacity-95 font-semibold py-6 text-base"
              >
                {submitting
                  ? "Please wait..."
                  : tab === "signin"
                  ? "Login 🚀"
                  : "Create Account 🎉"}
              </Button>
            </form>
          </Tabs>
        </Card>

        <p className="text-center text-xs text-muted-foreground mt-5">
          Made with 🧡 for India's kirana stores
        </p>
      </div>
    </div>
  );
};

export default Login;
