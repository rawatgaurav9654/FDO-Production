import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.102.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { beat_id } = await req.json();
    if (!beat_id) return new Response(JSON.stringify({ recommendations: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Get the source beat
    const { data: sourceBeat, error: beatError } = await supabase
      .from("beats")
      .select("*")
      .eq("id", beat_id)
      .single();

    if (beatError || !sourceBeat) {
      return new Response(JSON.stringify({ recommendations: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Find similar beats by genre + mood overlap
    let query = supabase
      .from("beats")
      .select("*")
      .eq("status", "active")
      .neq("id", beat_id)
      .limit(8);

    if (sourceBeat.genre) {
      query = query.eq("genre", sourceBeat.genre);
    }

    const { data: results } = await query;

    // Score and sort by similarity
    const scored = (results || []).map((beat: any) => {
      let score = 0;
      // Genre match
      if (beat.genre === sourceBeat.genre) score += 3;
      // BPM proximity
      if (beat.bpm && sourceBeat.bpm) {
        const bpmDiff = Math.abs(beat.bpm - sourceBeat.bpm);
        if (bpmDiff <= 10) score += 2;
        else if (bpmDiff <= 20) score += 1;
      }
      // Key match
      if (beat.key === sourceBeat.key) score += 2;
      // Mood overlap
      const sourceMoods = sourceBeat.mood_tags || [];
      const beatMoods = beat.mood_tags || [];
      const overlap = sourceMoods.filter((m: string) => beatMoods.includes(m)).length;
      score += overlap;
      // Popularity boost
      score += Math.min((beat.plays || 0) / 10000, 1);
      return { ...beat, _score: score };
    });

    scored.sort((a: any, b: any) => b._score - a._score);
    const recommendations = scored.slice(0, 6).map(({ _score, ...beat }: any) => beat);

    return new Response(JSON.stringify({ recommendations }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("recommendations error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
