import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.102.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const { query } = await req.json();
    if (!query) return new Response(JSON.stringify({ results: [] }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    // Use AI to parse natural language into structured filters
    const prompt = `Parse this music beat search query into structured filters. Query: "${query}"

Return ONLY a JSON object with these optional fields:
- genre: string (one of: Trap, R&B, Drill, Pop, Hip Hop, Lo-Fi, Afrobeat, Cinematic)
- mood: string (one of: Dark, Chill, Hype, Sad, Melodic, Aggressive, Dreamy, Bouncy)
- bpm_min: number
- bpm_max: number
- key: string (e.g. "Am", "Cmaj")
- keywords: string[] (other search terms)

Example: "dark trap beat 140 bpm" → {"genre":"Trap","mood":"Dark","bpm_min":135,"bpm_max":145}`;

    const aiResponse = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "user", content: prompt }],
      }),
    });

    if (!aiResponse.ok) {
      const status = aiResponse.status;
      if (status === 429) return new Response(JSON.stringify({ error: "Rate limited" }), { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      if (status === 402) return new Response(JSON.stringify({ error: "Credits exhausted" }), { status: 402, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      throw new Error(`AI gateway error: ${status}`);
    }

    const aiData = await aiResponse.json();
    const content = aiData.choices?.[0]?.message?.content || "{}";
    const jsonMatch = content.match(/\{[\s\S]*?\}/);
    const filters = jsonMatch ? JSON.parse(jsonMatch[0]) : {};

    // Query Supabase with parsed filters
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    let dbQuery = supabase.from("beats").select("*").eq("status", "active");

    if (filters.genre) dbQuery = dbQuery.ilike("genre", `%${filters.genre}%`);
    if (filters.key) dbQuery = dbQuery.ilike("key", `%${filters.key}%`);
    if (filters.bpm_min) dbQuery = dbQuery.gte("bpm", filters.bpm_min);
    if (filters.bpm_max) dbQuery = dbQuery.lte("bpm", filters.bpm_max);
    if (filters.mood) dbQuery = dbQuery.contains("mood_tags", [filters.mood]);
    if (filters.keywords?.length) {
      const kw = filters.keywords.join(" ");
      dbQuery = dbQuery.or(`title.ilike.%${kw}%,description.ilike.%${kw}%`);
    }

    const { data: results, error } = await dbQuery.limit(20);
    if (error) throw error;

    return new Response(JSON.stringify({ filters, results: results || [] }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("smart-search error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
