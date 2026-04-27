
-- Membership tiers definition table
CREATE TABLE public.membership_tiers (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL UNIQUE,
  level integer NOT NULL DEFAULT 0,
  can_upload boolean NOT NULL DEFAULT true,
  max_beats integer DEFAULT NULL,
  can_collab boolean NOT NULL DEFAULT false,
  can_livestream boolean NOT NULL DEFAULT false,
  can_battle boolean NOT NULL DEFAULT false,
  can_book_sessions boolean NOT NULL DEFAULT false,
  description text,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.membership_tiers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view tiers" ON public.membership_tiers FOR SELECT USING (true);
CREATE POLICY "Admins can insert tiers" ON public.membership_tiers FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update tiers" ON public.membership_tiers FOR UPDATE USING (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete tiers" ON public.membership_tiers FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- Seed default tiers
INSERT INTO public.membership_tiers (name, level, can_upload, max_beats, can_collab, can_livestream, can_battle, can_book_sessions, description) VALUES
  ('novice', 0, true, 5, false, false, false, false, 'Free tier — upload up to 5 beats'),
  ('pro', 1, true, NULL, true, true, true, true, 'Pro tier — unlimited uploads, all features'),
  ('elite', 2, true, NULL, true, true, true, true, 'Elite tier — admin-assigned, premium badge');

-- User badges table
CREATE TABLE public.user_badges (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL,
  badge_name text NOT NULL,
  badge_type text NOT NULL DEFAULT 'achievement',
  awarded_by uuid,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, badge_name)
);

ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own badges" ON public.user_badges FOR SELECT USING (user_id = auth.uid() OR has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can award badges" ON public.user_badges FOR INSERT WITH CHECK (has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can remove badges" ON public.user_badges FOR DELETE USING (has_role(auth.uid(), 'admin'));

-- Add membership_tier to profiles
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS membership_tier text NOT NULL DEFAULT 'novice';

-- Allow admins to update any profile (for tier changes)
CREATE POLICY "Admins can update any profile" ON public.profiles FOR UPDATE USING (has_role(auth.uid(), 'admin'));

-- Allow admins to view all orders for revenue stats
CREATE POLICY "Admins can view all orders" ON public.orders FOR SELECT USING (has_role(auth.uid(), 'admin'));

-- Allow admins to view all beats
-- (already covered by existing policy with has_role check)

-- Allow admins to manage beat battles
CREATE POLICY "Admins can update battles" ON public.beat_battles FOR UPDATE USING (has_role(auth.uid(), 'admin'));
