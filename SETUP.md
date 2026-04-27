# Setup — Producer approval, credits & Stripe

This guide activates the new role-based signup, producer approval, and Stripe-backed
membership/credit system. Everything below is **real** — no mocks.

---

## 0 · Prerequisites

- Supabase CLI installed (`npm i -g supabase`) and logged in (`supabase login`)
- Stripe account (test mode is fine): https://dashboard.stripe.com
- Project linked: `supabase link --project-ref xfdpwwxboewttkzadadr`

---

## 1 · Fill in `.env`

Open `.env` and paste real values into the empty quotes:

```ini
VITE_STRIPE_PUBLISHABLE_KEY="pk_test_..."   # from Stripe → Developers → API keys
STRIPE_SECRET_KEY="sk_test_..."             # only used by edge functions, not the browser
STRIPE_WEBHOOK_SECRET="whsec_..."           # filled in step 5 below
VITE_ADMIN_EMAIL="you@example.com"          # email you'll sign up with to be admin
```

Restart `npm run dev` after editing `.env`.

---

## 2 · Apply the database migration

```bash
supabase db push
```

This creates: `producer_applications`, `credit_plans`, `credit_subscriptions`,
`credit_wallets`, `credit_transactions`, `beat_unlocks`, plus the
`spend_credits_to_unlock_beat` and `grant_admin_by_email` RPCs and a seeded
**Premium Artist** plan ($30 = 100 credits, 30-day duration).

---

## 3 · Set Supabase function secrets

Edge functions read these from the Supabase secret store, not from `.env`:

```bash
supabase secrets set STRIPE_SECRET_KEY="sk_test_..."
supabase secrets set STRIPE_WEBHOOK_SECRET="whsec_..."   # placeholder for now; replace in step 5
supabase secrets set ADMIN_EMAIL="you@example.com"
```

---

## 4 · Deploy the edge functions

```bash
supabase functions deploy create-checkout
supabase functions deploy stripe-webhook --no-verify-jwt
supabase functions deploy bootstrap-admin
```

`stripe-webhook` is deployed without JWT verification because Stripe doesn't send
JWTs — the function verifies the Stripe signature instead.

After deploy, note the URL of `stripe-webhook` — it will look like:

```
https://xfdpwwxboewttkzadadr.supabase.co/functions/v1/stripe-webhook
```

---

## 5 · Create the Stripe webhook

1. Go to https://dashboard.stripe.com/test/webhooks → **Add endpoint**
2. URL: paste the `stripe-webhook` URL from step 4
3. Listen for: **`checkout.session.completed`**
4. Click **Add endpoint** → copy the **Signing secret** (`whsec_...`)
5. Update the Supabase secret with the real value:

```bash
supabase secrets set STRIPE_WEBHOOK_SECRET="whsec_..."
supabase functions deploy stripe-webhook --no-verify-jwt   # redeploy to pick up new secret
```

---

## 6 · Bootstrap the admin user

1. Go to `/signup` and sign up with the email you set as `VITE_ADMIN_EMAIL`
2. Pick any role — the admin role is granted automatically because the email matches
3. Log in → you'll be routed to `/admin`

> If Supabase Auth has "Confirm email" enabled, you must verify the email first
> (check Supabase Dashboard → Authentication → Providers → Email).

---

## 7 · End-to-end test

**As admin:**
- `/admin` → tab **Credit Plans**: confirm "Premium Artist" plan exists, edit if you want
- `/admin` → tab **Producer Approvals**: empty list (no applications yet)

**As producer (separate account):**
- `/signup` → role **Producer** → fill profile → redirected to `/producer/apply`
- Submit application → redirected to `/producer/pending` (waiting screen)
- Try to visit `/dashboard/producer/upload` → bounced back to `/producer/pending`

**Back as admin:**
- `/admin?tab=producers` → see the application → click **Review** → **Approve**

**Back as producer:**
- Click **Refresh status** on the pending screen → redirected to `/dashboard/producer`
- Upload a beat at `/dashboard/producer/upload`. Toggle "Free beat?" off to charge credits.

**As artist (third account):**
- `/signup` → role **Artist / Buyer** → redirected to `/beats`
- Click a free beat → plays normally
- Click a paid beat → "Unlock for X credits" button. Without credits, click **Get membership** → `/membership`
- Buy the **Premium Artist** plan → redirected to Stripe Checkout (test card `4242 4242 4242 4242`, any future expiry, any CVC)
- After payment, returned to `/membership?status=success`. Within a few seconds the webhook fires, balance shows **100 credits**.
- Go back to the paid beat → unlock works.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| "Stripe not configured" when clicking Buy | Run step 3 + redeploy `create-checkout` |
| Webhook fires but balance doesn't update | Check `supabase functions logs stripe-webhook` — usually a missing/wrong `STRIPE_WEBHOOK_SECRET` |
| Admin tab not visible after signup | Ensure `VITE_ADMIN_EMAIL` matches the signup email exactly (case-insensitive). Re-login to retrigger `bootstrap-admin`. |
| Producer stuck on pending after approval | Click **Refresh status** on `/producer/pending`. Approval grants the role server-side via DB trigger. |
| `relation "producer_applications" does not exist` | `supabase db push` failed or wasn't run — check `supabase db push --debug` |

---

## Architecture notes

- Roles live in `user_roles` (separate from profiles, per Supabase security best-practice).
  `admin` role gates `/admin/*`, `producer` role + `profiles.is_producer_approved=true` gates `/dashboard/producer/*`.
- Producer approval is one-way: trigger `on_producer_application_approved` writes the role + sets `is_producer_approved` atomically on update.
- Credits flow: Stripe Checkout → webhook → `credit_subscriptions` row + wallet topup + `credit_transactions` log.
- Spending credits goes through `spend_credits_to_unlock_beat(beat_id)` RPC which is atomic (row-level lock on wallet).
- The `bootstrap-admin` edge function reads the caller's email from the verified JWT (not the request body) — it can't be spoofed.
