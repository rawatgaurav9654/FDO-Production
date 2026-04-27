-- Add rights metadata columns to beats
ALTER TABLE public.beats
  ADD COLUMN IF NOT EXISTS legal_name text,
  ADD COLUMN IF NOT EXISTS publishing_name text,
  ADD COLUMN IF NOT EXISTS pro_affiliation text,
  ADD COLUMN IF NOT EXISTS sample_clearance_status text DEFAULT 'not_applicable';

-- DMCA Requests table
CREATE TABLE public.dmca_requests (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  claimant_user_id uuid NOT NULL,
  claimant_name text NOT NULL,
  claimant_email text NOT NULL,
  beat_id uuid REFERENCES public.beats(id) ON DELETE SET NULL,
  original_work_url text,
  description text NOT NULL,
  sworn_statement boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'pending',
  admin_notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.dmca_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can submit DMCA requests"
  ON public.dmca_requests FOR INSERT
  WITH CHECK (auth.uid() = claimant_user_id);

CREATE POLICY "Claimants and admins can view DMCA requests"
  ON public.dmca_requests FOR SELECT
  USING (auth.uid() = claimant_user_id OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update DMCA requests"
  ON public.dmca_requests FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

-- Disputes table
CREATE TABLE public.disputes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  order_id uuid REFERENCES public.orders(id) ON DELETE SET NULL,
  filed_by uuid NOT NULL,
  against_user_id uuid NOT NULL,
  reason text NOT NULL,
  description text NOT NULL,
  status text NOT NULL DEFAULT 'open',
  resolution text,
  admin_notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.disputes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can file disputes"
  ON public.disputes FOR INSERT
  WITH CHECK (auth.uid() = filed_by);

CREATE POLICY "Involved parties and admins can view disputes"
  ON public.disputes FOR SELECT
  USING (auth.uid() = filed_by OR auth.uid() = against_user_id OR has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update disputes"
  ON public.disputes FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

-- Triggers for updated_at
CREATE TRIGGER update_dmca_requests_updated_at
  BEFORE UPDATE ON public.dmca_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_disputes_updated_at
  BEFORE UPDATE ON public.disputes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();