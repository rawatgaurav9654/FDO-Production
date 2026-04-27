-- =========================================================================
-- Producer approval workflow + buyer credit/membership system
-- =========================================================================

-- -------------------------------------------------------------------------
-- 1. Producer approval: add approval state to profiles + applications table
-- -------------------------------------------------------------------------

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_producer_approved BOOLEAN NOT NULL DEFAULT FALSE;

CREATE TYPE public.producer_application_status AS ENUM ('pending', 'approved', 'rejected');

CREATE TABLE public.producer_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  stage_name TEXT NOT NULL,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  country TEXT,
  years_experience INTEGER,
  genres TEXT[] DEFAULT '{}',
  portfolio_url TEXT,
  social_links JSONB DEFAULT '{}',
  bio TEXT,
  sample_beat_url TEXT,
  status public.producer_application_status NOT NULL DEFAULT 'pending',
  admin_notes TEXT,
  reviewed_by UUID REFERENCES auth.users(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.producer_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Applicants can view own application"
  ON public.producer_applications FOR SELECT
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Applicants can insert own application"
  ON public.producer_applications FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "Applicants can update own pending application"
  ON public.producer_applications FOR UPDATE
  USING (user_id = auth.uid() AND status = 'pending');

CREATE POLICY "Admins can update any application"
  ON public.producer_applications FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_producer_applications_status ON public.producer_applications(status);
CREATE INDEX idx_producer_applications_user_id ON public.producer_applications(user_id);

-- On approval: grant producer role + mark profile approved
CREATE OR REPLACE FUNCTION public.on_producer_application_approved()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'approved' AND (OLD.status IS DISTINCT FROM 'approved') THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (NEW.user_id, 'producer')
    ON CONFLICT (user_id, role) DO NOTHING;

    UPDATE public.profiles
      SET is_producer_approved = TRUE,
          role = 'producer',
          updated_at = now()
      WHERE user_id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_producer_application_approved
  AFTER UPDATE ON public.producer_applications
  FOR EACH ROW
  EXECUTE FUNCTION public.on_producer_application_approved();

-- -------------------------------------------------------------------------
-- 2. Credit plans (admin-managed subscription/credit packs for buyers)
-- -------------------------------------------------------------------------

CREATE TABLE public.credit_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price_cents INTEGER NOT NULL,
  currency TEXT NOT NULL DEFAULT 'usd',
  credits INTEGER NOT NULL,
  duration_days INTEGER,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  stripe_price_id TEXT,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.credit_plans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active plans"
  ON public.credit_plans FOR SELECT
  USING (is_active = TRUE OR public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can insert plans"
  ON public.credit_plans FOR INSERT
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update plans"
  ON public.credit_plans FOR UPDATE
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete plans"
  ON public.credit_plans FOR DELETE
  USING (public.has_role(auth.uid(), 'admin'));

-- Seed the default plan the user asked for: $30 = 100 credits, 30 days
INSERT INTO public.credit_plans (name, description, price_cents, currency, credits, duration_days, sort_order)
VALUES
  ('Premium Artist', 'Unlock 100 credits for premium beats — valid 30 days', 3000, 'usd', 100, 30, 1);

-- -------------------------------------------------------------------------
-- 3. Credit subscriptions (active paid membership per buyer)
-- -------------------------------------------------------------------------

CREATE TABLE public.credit_subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_id UUID NOT NULL REFERENCES public.credit_plans(id),
  stripe_customer_id TEXT,
  stripe_subscription_id TEXT,
  stripe_payment_intent_id TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  starts_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.credit_subscriptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own subscriptions"
  ON public.credit_subscriptions FOR SELECT
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Inserts happen via edge function (service role). No client-side INSERT policy.

CREATE INDEX idx_credit_subscriptions_user_id ON public.credit_subscriptions(user_id);
CREATE INDEX idx_credit_subscriptions_status ON public.credit_subscriptions(status);

-- -------------------------------------------------------------------------
-- 4. Credit wallets (current balance per user)
-- -------------------------------------------------------------------------

CREATE TABLE public.credit_wallets (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  balance INTEGER NOT NULL DEFAULT 0,
  lifetime_earned INTEGER NOT NULL DEFAULT 0,
  lifetime_spent INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.credit_wallets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own wallet"
  ON public.credit_wallets FOR SELECT
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- Writes only via edge functions (service role).

-- -------------------------------------------------------------------------
-- 5. Credit transactions (audit log for every credit change)
-- -------------------------------------------------------------------------

CREATE TYPE public.credit_txn_kind AS ENUM ('purchase', 'spend', 'refund', 'admin_grant', 'expire');

CREATE TABLE public.credit_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kind public.credit_txn_kind NOT NULL,
  amount INTEGER NOT NULL,
  balance_after INTEGER NOT NULL,
  beat_id UUID REFERENCES public.beats(id) ON DELETE SET NULL,
  subscription_id UUID REFERENCES public.credit_subscriptions(id) ON DELETE SET NULL,
  metadata JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own transactions"
  ON public.credit_transactions FOR SELECT
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE INDEX idx_credit_transactions_user_id ON public.credit_transactions(user_id);

-- -------------------------------------------------------------------------
-- 6. Beat unlocks (which buyer has unlocked which beat with credits)
-- -------------------------------------------------------------------------

CREATE TABLE public.beat_unlocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  beat_id UUID NOT NULL REFERENCES public.beats(id) ON DELETE CASCADE,
  credits_spent INTEGER NOT NULL,
  transaction_id UUID REFERENCES public.credit_transactions(id) ON DELETE SET NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, beat_id)
);

ALTER TABLE public.beat_unlocks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own unlocks"
  ON public.beat_unlocks FOR SELECT
  USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

-- -------------------------------------------------------------------------
-- 7. Beats: add credit_cost. credit_cost = 0 means FREE.
-- -------------------------------------------------------------------------

ALTER TABLE public.beats
  ADD COLUMN IF NOT EXISTS credit_cost INTEGER NOT NULL DEFAULT 0;

-- -------------------------------------------------------------------------
-- 8. RPC: spend credits atomically to unlock a beat
-- -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.spend_credits_to_unlock_beat(_beat_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_id UUID := auth.uid();
  _cost INTEGER;
  _balance INTEGER;
  _txn_id UUID;
  _existing UUID;
BEGIN
  IF _user_id IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT id INTO _existing FROM public.beat_unlocks
    WHERE user_id = _user_id AND beat_id = _beat_id;
  IF _existing IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'already_unlocked', true);
  END IF;

  SELECT credit_cost INTO _cost FROM public.beats WHERE id = _beat_id;
  IF _cost IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'beat_not_found');
  END IF;
  IF _cost = 0 THEN
    RETURN jsonb_build_object('ok', true, 'free', true);
  END IF;

  INSERT INTO public.credit_wallets (user_id, balance)
    VALUES (_user_id, 0)
    ON CONFLICT (user_id) DO NOTHING;

  SELECT balance INTO _balance FROM public.credit_wallets
    WHERE user_id = _user_id FOR UPDATE;

  IF _balance < _cost THEN
    RETURN jsonb_build_object('ok', false, 'error', 'insufficient_credits', 'balance', _balance, 'cost', _cost);
  END IF;

  UPDATE public.credit_wallets
    SET balance = balance - _cost,
        lifetime_spent = lifetime_spent + _cost,
        updated_at = now()
    WHERE user_id = _user_id;

  INSERT INTO public.credit_transactions (user_id, kind, amount, balance_after, beat_id)
    VALUES (_user_id, 'spend', -_cost, _balance - _cost, _beat_id)
    RETURNING id INTO _txn_id;

  INSERT INTO public.beat_unlocks (user_id, beat_id, credits_spent, transaction_id)
    VALUES (_user_id, _beat_id, _cost, _txn_id);

  RETURN jsonb_build_object('ok', true, 'balance_after', _balance - _cost, 'credits_spent', _cost);
END;
$$;

GRANT EXECUTE ON FUNCTION public.spend_credits_to_unlock_beat(UUID) TO authenticated;

-- -------------------------------------------------------------------------
-- 9. RPC: grant admin role by email (called by bootstrap-admin edge fn)
--    Idempotent; takes email so client can't spoof a different user.
-- -------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.grant_admin_by_email(_email TEXT)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_id UUID;
BEGIN
  SELECT id INTO _user_id FROM auth.users WHERE email = _email LIMIT 1;
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'No user with email %', _email;
  END IF;

  INSERT INTO public.user_roles (user_id, role)
    VALUES (_user_id, 'admin')
    ON CONFLICT (user_id, role) DO NOTHING;

  UPDATE public.profiles SET role = 'admin' WHERE user_id = _user_id;
END;
$$;

-- Only service-role should call this (edge function). Revoke from public.
REVOKE EXECUTE ON FUNCTION public.grant_admin_by_email(TEXT) FROM PUBLIC;

-- -------------------------------------------------------------------------
-- 10. Helper view: active subscription + wallet snapshot per user
-- -------------------------------------------------------------------------

CREATE OR REPLACE VIEW public.buyer_membership_status AS
SELECT
  u.id                                                         AS user_id,
  COALESCE(w.balance, 0)                                       AS credit_balance,
  (
    SELECT cs.id FROM public.credit_subscriptions cs
    WHERE cs.user_id = u.id
      AND cs.status = 'active'
      AND (cs.expires_at IS NULL OR cs.expires_at > now())
    ORDER BY cs.starts_at DESC LIMIT 1
  )                                                            AS active_subscription_id,
  (
    SELECT cs.expires_at FROM public.credit_subscriptions cs
    WHERE cs.user_id = u.id
      AND cs.status = 'active'
      AND (cs.expires_at IS NULL OR cs.expires_at > now())
    ORDER BY cs.starts_at DESC LIMIT 1
  )                                                            AS active_expires_at
FROM auth.users u
LEFT JOIN public.credit_wallets w ON w.user_id = u.id;

GRANT SELECT ON public.buyer_membership_status TO authenticated;
