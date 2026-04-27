import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";
import Stripe from "https://esm.sh/stripe@14.21.0?target=deno";

// This function MUST be deployed with verify_jwt = false — Stripe does not send JWTs.
serve(async (req) => {
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405 });
  }

  const STRIPE_SECRET_KEY = Deno.env.get("STRIPE_SECRET_KEY");
  const STRIPE_WEBHOOK_SECRET = Deno.env.get("STRIPE_WEBHOOK_SECRET");
  if (!STRIPE_SECRET_KEY || !STRIPE_WEBHOOK_SECRET) {
    return new Response("Stripe secrets not configured", { status: 500 });
  }

  const stripe = new Stripe(STRIPE_SECRET_KEY, { apiVersion: "2023-10-16" });
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing signature", { status: 400 });

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    console.error("Webhook signature verification failed", err);
    return new Response(`Webhook Error: ${err.message}`, { status: 400 });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const admin = createClient(supabaseUrl, serviceKey);

  try {
    if (event.type === "checkout.session.completed") {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.user_id;
      const planId = session.metadata?.plan_id;
      const credits = parseInt(session.metadata?.credits || "0", 10);
      const durationDays = session.metadata?.duration_days
        ? parseInt(session.metadata.duration_days, 10)
        : null;

      if (!userId || !planId || !credits) {
        console.error("Missing metadata on session", session.id);
        return new Response("Missing metadata", { status: 400 });
      }

      const expiresAt = durationDays
        ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString()
        : null;

      const { data: sub, error: subErr } = await admin
        .from("credit_subscriptions")
        .insert({
          user_id: userId,
          plan_id: planId,
          stripe_customer_id: session.customer as string | null,
          stripe_payment_intent_id: session.payment_intent as string | null,
          status: "active",
          expires_at: expiresAt,
        })
        .select("id")
        .single();
      if (subErr) throw subErr;

      // Upsert wallet
      const { data: wallet } = await admin
        .from("credit_wallets")
        .select("balance, lifetime_earned")
        .eq("user_id", userId)
        .maybeSingle();

      const newBalance = (wallet?.balance || 0) + credits;
      const newLifetime = (wallet?.lifetime_earned || 0) + credits;

      if (wallet) {
        const { error: updErr } = await admin
          .from("credit_wallets")
          .update({ balance: newBalance, lifetime_earned: newLifetime, updated_at: new Date().toISOString() })
          .eq("user_id", userId);
        if (updErr) throw updErr;
      } else {
        const { error: insErr } = await admin
          .from("credit_wallets")
          .insert({ user_id: userId, balance: newBalance, lifetime_earned: newLifetime });
        if (insErr) throw insErr;
      }

      const { error: txErr } = await admin.from("credit_transactions").insert({
        user_id: userId,
        kind: "purchase",
        amount: credits,
        balance_after: newBalance,
        subscription_id: sub.id,
        metadata: { stripe_session_id: session.id },
      });
      if (txErr) throw txErr;
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Webhook handler error", err);
    return new Response(`Handler error: ${err.message}`, { status: 500 });
  }
});
