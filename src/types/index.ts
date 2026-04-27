export type BeatLicense = "mp3" | "wav" | "exclusive";

export interface Beat {
  id: string;
  title: string;
  producer_id: string;
  producer_name: string;
  producer_avatar_url: string | null;
  artwork_url: string | null;
  preview_url: string | null;
  genre: string;
  mood: string | null;
  bpm: number;
  music_key: string;
  duration_seconds: number;
  price_cents: number;
  license: BeatLicense;
  tags: string[];
  plays: number;
  created_at: string;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  role: "artist" | "producer" | "both";
  bio: string | null;
}

export interface CartItem {
  beat: Beat;
  license: BeatLicense;
}

export interface Order {
  id: string;
  buyer_id: string;
  total_cents: number;
  status: "pending" | "paid" | "refunded";
  created_at: string;
}
