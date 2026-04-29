import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import fdoLogo from "@/assets/fdo-logo.png";

interface LocationState {
  email?: string;
  then?: string;
}

const Login = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { signIn, user, isRemoteAdmin, isApprovedProducer, producerApp, loading } = useAuth();

  const prefill = (location.state as LocationState | null) ?? {};

  const [email, setEmail] = useState(prefill.email ?? "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Already logged in? Bounce them to where they belong instead of showing the form.
  // Note: we use isRemoteAdmin (real Supabase admin) here, not the OR'd isAdmin —
  // otherwise a stale /admin/login local-session would hijack regular user logins.
  useEffect(() => {
    if (loading || !user) return;
    const target = prefill.then;
    if (target) navigate(target, { replace: true });
    else if (isRemoteAdmin) navigate("/admin", { replace: true });
    else if (isApprovedProducer) navigate("/dashboard/producer", { replace: true });
    else if (producerApp) navigate("/producer/pending", { replace: true });
    else navigate("/beats", { replace: true });
  }, [loading, user, isRemoteAdmin, isApprovedProducer, producerApp, navigate, prefill.then]);

  const routeAfterLogin = async () => {
    const { data: { user: authedUser } } = await supabase.auth.getUser();
    if (!authedUser) return navigate("/", { replace: true });

    if (prefill.then) {
      navigate(prefill.then, { replace: true });
      return;
    }

    const [{ data: roles }, { data: profile }, { data: app }] = await Promise.all([
      supabase.from("user_roles").select("role").eq("user_id", authedUser.id),
      supabase
        .from("profiles")
        .select("is_producer_approved, role")
        .eq("user_id", authedUser.id)
        .maybeSingle(),
      supabase
        .from("producer_applications")
        .select("status")
        .eq("user_id", authedUser.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    const adminRole = !!roles?.some((r: { role: string }) => r.role === "admin");
    if (adminRole) return navigate("/admin", { replace: true });

    if (profile?.is_producer_approved) return navigate("/dashboard/producer", { replace: true });

    if (app) {
      if (app.status === "pending" || app.status === "rejected") {
        return navigate("/producer/pending", { replace: true });
      }
      if (app.status === "approved") return navigate("/dashboard/producer", { replace: true });
    }

    // No application and not approved → producer who hasn't applied OR plain buyer.
    navigate("/beats", { replace: true });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    const { error } = await signIn(email, password);
    setIsLoading(false);

    if (error) {
      const msg = error.toLowerCase();
      if (msg.includes("email not confirmed")) {
        toast.error("Please verify your email before logging in. Check your inbox.");
      } else if (msg.includes("invalid login credentials") || msg.includes("invalid email or password")) {
        toast.error("Wrong email or password.");
      } else if (msg.includes("not found") || msg.includes("no user")) {
        toast.error("No account with that email. Sign up first.");
      } else {
        toast.error(error);
      }
      return;
    }
    toast.success("Welcome back!");
    await routeAfterLogin();
  };

  // While AuthContext is still booting and we may already have a session, hide the form
  // briefly so we don't flash it before the redirect-effect runs.
  if (loading || user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2 mb-8">
          <img src={fdoLogo} alt="FDOproduction" className="h-16 w-auto" />
        </Link>
        <div className="glass rounded-xl p-8">
          <h1 className="font-display text-2xl font-bold text-foreground text-center mb-2">Welcome back</h1>
          <p className="text-muted-foreground text-center text-sm mb-8">
            {prefill.email ? "Log in to continue" : "Log in to your account"}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 bg-muted border-border"
                required
                autoComplete="email"
              />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pl-10 pr-10 bg-muted border-border"
                required
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <Button
              type="submit"
              className="w-full bg-gradient-to-r from-primary to-secondary hover:opacity-90"
              disabled={isLoading}
            >
              {isLoading ? "Logging in..." : "Log in"}
            </Button>
          </form>
          <p className="text-center text-sm text-muted-foreground mt-6">
            Don't have an account? <Link to="/signup" className="text-primary hover:underline">Sign up</Link>
          </p>
          <p className="text-center text-xs text-muted-foreground/70 mt-2">
            Staff? <Link to="/admin/login" className="text-primary/80 hover:underline">Admin login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
