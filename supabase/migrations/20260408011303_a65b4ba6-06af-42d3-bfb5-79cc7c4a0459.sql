-- Streams table
CREATE TABLE public.streams (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  host_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  status text NOT NULL DEFAULT 'live',
  viewer_count integer DEFAULT 0,
  beat_drop_id uuid REFERENCES public.beats(id) ON DELETE SET NULL,
  started_at timestamp with time zone NOT NULL DEFAULT now(),
  ended_at timestamp with time zone
);

ALTER TABLE public.streams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view streams" ON public.streams FOR SELECT USING (true);
CREATE POLICY "Hosts can create streams" ON public.streams FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Hosts can update own streams" ON public.streams FOR UPDATE USING (auth.uid() = host_id);

-- Scheduled streams
CREATE TABLE public.scheduled_streams (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  host_id uuid NOT NULL,
  title text NOT NULL,
  description text,
  scheduled_at timestamp with time zone NOT NULL,
  duration_minutes integer DEFAULT 60,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.scheduled_streams ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view scheduled streams" ON public.scheduled_streams FOR SELECT USING (true);
CREATE POLICY "Hosts can create scheduled streams" ON public.scheduled_streams FOR INSERT WITH CHECK (auth.uid() = host_id);
CREATE POLICY "Hosts can update own scheduled streams" ON public.scheduled_streams FOR UPDATE USING (auth.uid() = host_id);
CREATE POLICY "Hosts can delete own scheduled streams" ON public.scheduled_streams FOR DELETE USING (auth.uid() = host_id);

-- Stream chat
CREATE TABLE public.stream_chat (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stream_id uuid NOT NULL REFERENCES public.streams(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  content text NOT NULL,
  message_type text NOT NULL DEFAULT 'chat',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.stream_chat ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view stream chat" ON public.stream_chat FOR SELECT USING (true);
CREATE POLICY "Authenticated users can send chat" ON public.stream_chat FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Stream tips
CREATE TABLE public.stream_tips (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stream_id uuid NOT NULL REFERENCES public.streams(id) ON DELETE CASCADE,
  tipper_id uuid NOT NULL,
  amount numeric NOT NULL DEFAULT 0,
  message text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.stream_tips ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tips viewable by tipper and host" ON public.stream_tips FOR SELECT
  USING (auth.uid() = tipper_id OR EXISTS (SELECT 1 FROM public.streams WHERE streams.id = stream_tips.stream_id AND streams.host_id = auth.uid()));
CREATE POLICY "Authenticated users can tip" ON public.stream_tips FOR INSERT WITH CHECK (auth.uid() = tipper_id);

-- Beat battles
CREATE TABLE public.beat_battles (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  stream_id uuid REFERENCES public.streams(id) ON DELETE SET NULL,
  producer_1_id uuid NOT NULL,
  producer_2_id uuid NOT NULL,
  producer_1_beat_id uuid REFERENCES public.beats(id) ON DELETE SET NULL,
  producer_2_beat_id uuid REFERENCES public.beats(id) ON DELETE SET NULL,
  status text NOT NULL DEFAULT 'pending',
  winner_id uuid,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

ALTER TABLE public.beat_battles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view battles" ON public.beat_battles FOR SELECT USING (true);
CREATE POLICY "Participants can create battles" ON public.beat_battles FOR INSERT
  WITH CHECK (auth.uid() = producer_1_id OR auth.uid() = producer_2_id);
CREATE POLICY "Participants can update battles" ON public.beat_battles FOR UPDATE
  USING (auth.uid() = producer_1_id OR auth.uid() = producer_2_id);

-- Battle votes
CREATE TABLE public.battle_votes (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  battle_id uuid NOT NULL REFERENCES public.beat_battles(id) ON DELETE CASCADE,
  voter_id uuid NOT NULL,
  voted_for integer NOT NULL,
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(battle_id, voter_id)
);

ALTER TABLE public.battle_votes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view votes" ON public.battle_votes FOR SELECT USING (true);
CREATE POLICY "Authenticated users can vote" ON public.battle_votes FOR INSERT WITH CHECK (auth.uid() = voter_id);

-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE public.stream_chat;
ALTER PUBLICATION supabase_realtime ADD TABLE public.battle_votes;