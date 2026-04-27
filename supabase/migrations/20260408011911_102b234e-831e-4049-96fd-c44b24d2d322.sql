-- Create all tables first, then add policies

CREATE TABLE public.collab_rooms (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  owner_id uuid NOT NULL,
  description text,
  invite_code text UNIQUE DEFAULT substr(md5(random()::text), 1, 8),
  status text NOT NULL DEFAULT 'active',
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE public.collab_room_members (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid NOT NULL REFERENCES public.collab_rooms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  role text NOT NULL DEFAULT 'member',
  joined_at timestamp with time zone NOT NULL DEFAULT now(),
  UNIQUE(room_id, user_id)
);

CREATE TABLE public.collab_files (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid NOT NULL REFERENCES public.collab_rooms(id) ON DELETE CASCADE,
  uploader_id uuid NOT NULL,
  file_name text NOT NULL,
  file_url text NOT NULL,
  file_type text DEFAULT 'audio',
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE public.collab_comments (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id uuid NOT NULL REFERENCES public.collab_rooms(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  content text NOT NULL,
  timestamp_seconds integer,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE public.session_slots (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  producer_id uuid NOT NULL,
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  price numeric NOT NULL DEFAULT 0,
  is_booked boolean NOT NULL DEFAULT false,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

CREATE TABLE public.session_bookings (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slot_id uuid NOT NULL REFERENCES public.session_slots(id) ON DELETE CASCADE,
  artist_id uuid NOT NULL,
  producer_id uuid NOT NULL,
  status text NOT NULL DEFAULT 'confirmed',
  notes text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on all tables
ALTER TABLE public.collab_rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collab_room_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collab_files ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.collab_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_slots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.session_bookings ENABLE ROW LEVEL SECURITY;

-- collab_rooms policies (now collab_room_members exists)
CREATE POLICY "Members can view rooms" ON public.collab_rooms FOR SELECT
  USING (owner_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.collab_room_members WHERE room_id = collab_rooms.id AND user_id = auth.uid()
  ));
CREATE POLICY "Users can create rooms" ON public.collab_rooms FOR INSERT
  WITH CHECK (auth.uid() = owner_id);
CREATE POLICY "Owners can update rooms" ON public.collab_rooms FOR UPDATE
  USING (auth.uid() = owner_id);
CREATE POLICY "Owners can delete rooms" ON public.collab_rooms FOR DELETE
  USING (auth.uid() = owner_id);

-- collab_room_members policies
CREATE POLICY "Members can view membership" ON public.collab_room_members FOR SELECT
  USING (user_id = auth.uid() OR EXISTS (
    SELECT 1 FROM public.collab_room_members m2 WHERE m2.room_id = collab_room_members.room_id AND m2.user_id = auth.uid()
  ));
CREATE POLICY "Users can join rooms" ON public.collab_room_members FOR INSERT
  WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can leave rooms" ON public.collab_room_members FOR DELETE
  USING (auth.uid() = user_id);

-- collab_files policies
CREATE POLICY "Room members can view files" ON public.collab_files FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.collab_room_members WHERE room_id = collab_files.room_id AND user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.collab_rooms WHERE id = collab_files.room_id AND owner_id = auth.uid()
  ));
CREATE POLICY "Room members can upload files" ON public.collab_files FOR INSERT
  WITH CHECK (auth.uid() = uploader_id AND (EXISTS (
    SELECT 1 FROM public.collab_room_members WHERE room_id = collab_files.room_id AND user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.collab_rooms WHERE id = collab_files.room_id AND owner_id = auth.uid()
  )));

-- collab_comments policies
CREATE POLICY "Room members can view comments" ON public.collab_comments FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.collab_room_members WHERE room_id = collab_comments.room_id AND user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.collab_rooms WHERE id = collab_comments.room_id AND owner_id = auth.uid()
  ));
CREATE POLICY "Room members can post comments" ON public.collab_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id AND (EXISTS (
    SELECT 1 FROM public.collab_room_members WHERE room_id = collab_comments.room_id AND user_id = auth.uid()
  ) OR EXISTS (
    SELECT 1 FROM public.collab_rooms WHERE id = collab_comments.room_id AND owner_id = auth.uid()
  )));

-- session_slots policies
CREATE POLICY "Anyone can view slots" ON public.session_slots FOR SELECT USING (true);
CREATE POLICY "Producers can create slots" ON public.session_slots FOR INSERT
  WITH CHECK (auth.uid() = producer_id);
CREATE POLICY "Producers can update own slots" ON public.session_slots FOR UPDATE
  USING (auth.uid() = producer_id);
CREATE POLICY "Producers can delete own slots" ON public.session_slots FOR DELETE
  USING (auth.uid() = producer_id);

-- session_bookings policies
CREATE POLICY "Parties can view bookings" ON public.session_bookings FOR SELECT
  USING (auth.uid() = artist_id OR auth.uid() = producer_id);
CREATE POLICY "Artists can create bookings" ON public.session_bookings FOR INSERT
  WITH CHECK (auth.uid() = artist_id);
CREATE POLICY "Parties can update bookings" ON public.session_bookings FOR UPDATE
  USING (auth.uid() = artist_id OR auth.uid() = producer_id);

-- Enable realtime on collab_comments
ALTER PUBLICATION supabase_realtime ADD TABLE public.collab_comments;