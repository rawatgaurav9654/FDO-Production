import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const SYSTEM_PROMPTS: Record<string, string> = {
  producer: `You are **FDO Producer AI** — an expert music production assistant. You help producers with:
- **Mixing & mastering**: EQ, compression, saturation, stereo imaging, loudness standards (LUFS)
- **Sound design**: synthesizer programming, layering, texturing, foley techniques
- **Arrangement**: song structure, transitions, drops, builds, breakdowns
- **Sample suggestions**: recommend sample packs, drum kits, instrument libraries by genre
- **Workflow tips**: DAW shortcuts, plugin recommendations, CPU optimization, session organization
- **Music theory for producers**: chord progressions, scales, rhythm patterns, countermelodies

Be concise, practical, and genre-aware. If the user mentions a genre (trap, R&B, boom-bap, EDM, etc.), tailor advice to that style. Use music production terminology naturally. Format tips with bullet points and bold key terms.`,

  artist: `You are **FDO Songwriter AI** — a creative songwriting assistant. You help artists with:
- **Lyrics**: write original lyrics from themes, moods, stories, or emotions the user describes
- **Rhyme schemes**: suggest rhymes for words or sentences, multisyllabic rhymes, internal rhymes, slant rhymes
- **Song structure**: verse/chorus/bridge layouts, hooks, pre-chorus ideas
- **Melody ideas**: describe melodic contours, rhythmic patterns, note suggestions (in words)
- **Wordplay & punchlines**: metaphors, similes, double entendres, alliteration
- **Mood & tone**: help translate emotions/stories into lyrical content

When writing lyrics, format them clearly with [Verse], [Chorus], [Bridge] labels. Be creative, original, and match the artist's requested tone. If they provide existing lyrics, build on their style.`,
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, role } = await req.json();

    if (!messages || !Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "messages array is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const systemPrompt = SYSTEM_PROMPTS[role] || SYSTEM_PROMPTS.producer;
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add funds in Settings." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const text = await response.text();
      console.error("AI gateway error:", response.status, text);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("ai-assistant error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
