import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Coins, Crown } from "lucide-react";
import { toast } from "sonner";

interface Plan {
  id: string;
  name: string;
  description: string | null;
  price_cents: number;
  currency: string;
  credits: number;
  duration_days: number | null;
  sort_order: number;
}

const formatPrice = (cents: number, currency: string) =>
  new Intl.NumberFormat(undefined, { style: "currency", currency: currency.toUpperCase() }).format(cents / 100);

const Membership = () => {
  const { user, loading, membership, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(true);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [params] = useSearchParams();

  useEffect(() => {
    if (!loading && !user) navigate("/login");
  }, [loading, user, navigate]);

  useEffect(() => {
    (async () => {
      const { data, error } = await supabase
        .from("credit_plans")
        .select("id, name, description, price_cents, currency, credits, duration_days, sort_order")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (!error && data) setPlans(data as Plan[]);
      setLoadingPlans(false);
    })();
  }, []);

  useEffect(() => {
    const status = params.get("status");
    if (status === "success") {
      toast.success("Payment received. Your credits will appear shortly.");
      refreshProfile();
    } else if (status === "cancel") {
      toast.info("Checkout cancelled.");
    }
  }, [params, refreshProfile]);

  const handleBuy = async (planId: string) => {
    setBusyPlanId(planId);
    try {
      const { data, error } = await supabase.functions.invoke("create-checkout", {
        body: { plan_id: planId },
      });
      if (error) throw error;
      if (!data?.url) throw new Error("No checkout URL returned");
      window.location.href = data.url as string;
    } catch (err) {
      toast.error((err as Error).message || "Could not start checkout");
      setBusyPlanId(null);
    }
  };

  return (
    <div className="min-h-screen bg-background px-4 py-12">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="font-display text-3xl md:text-4xl font-bold mb-3">Premium membership</h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Free beats are available to everyone. Premium beats require credits — pick a plan below to top up.
          </p>
        </div>

        {user && (
          <div className="glass rounded-xl p-5 mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                <Coins className="w-5 h-5 text-primary" />
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Your balance</div>
                <div className="font-semibold text-lg">{membership.credit_balance} credits</div>
              </div>
            </div>
            {membership.active_expires_at && (
              <div className="text-right text-sm">
                <div className="text-muted-foreground">Active until</div>
                <div className="font-medium">
                  {new Date(membership.active_expires_at).toLocaleDateString()}
                </div>
              </div>
            )}
          </div>
        )}

        {loadingPlans ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : plans.length === 0 ? (
          <div className="text-center text-muted-foreground py-16">No plans available yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {plans.map((p) => (
              <Card key={p.id} className="glass border-border/50">
                <CardHeader>
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center mb-2">
                    <Crown className="w-6 h-6 text-primary" />
                  </div>
                  <CardTitle className="font-display">{p.name}</CardTitle>
                  <div className="text-3xl font-bold">
                    {formatPrice(p.price_cents, p.currency)}
                    {p.duration_days ? (
                      <span className="text-base font-normal text-muted-foreground"> / {p.duration_days}d</span>
                    ) : null}
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm mb-6">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-500" />
                      {p.credits} credits to unlock premium beats
                    </li>
                    {p.duration_days && (
                      <li className="flex items-center gap-2">
                        <Check className="w-4 h-4 text-green-500" />
                        Access for {p.duration_days} days
                      </li>
                    )}
                    {p.description && (
                      <li className="text-muted-foreground">{p.description}</li>
                    )}
                  </ul>
                  <Button
                    className="w-full bg-gradient-to-r from-primary to-secondary"
                    onClick={() => handleBuy(p.id)}
                    disabled={busyPlanId === p.id}
                  >
                    {busyPlanId === p.id ? "Redirecting…" : "Buy now"}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Membership;
