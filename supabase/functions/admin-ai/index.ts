import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) throw new Error("LOVABLE_API_KEY not configured");

    const authHeader = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Verify admin
    if (authHeader) {
      const token = authHeader.replace("Bearer ", "");
      const { data: { user }, error } = await createClient(supabaseUrl, Deno.env.get("SUPABASE_ANON_KEY")!, {
        global: { headers: { Authorization: `Bearer ${token}` } }
      }).auth.getUser();
      if (error || !user) {
        return new Response(JSON.stringify({ error: "Unauthorized" }), { status: 401, headers: corsHeaders });
      }
      const { data: roleData } = await supabase.from("user_roles").select("role").eq("user_id", user.id).eq("role", "admin").maybeSingle();
      if (!roleData) {
        return new Response(JSON.stringify({ error: "Admin access required" }), { status: 403, headers: corsHeaders });
      }
    }

    const { action, ...params } = await req.json();

    if (action === "generate-blog") {
      const { topic, category } = params;
      const systemPrompt = `You are a music industry blog writer for FDOproduction, a beat marketplace platform. Write engaging, SEO-friendly blog posts about music production, beat making, the music industry, and artist development. Format with markdown. Include a compelling title at the start with # heading.`;

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: `Write a blog post about: ${topic}. Category: ${category || "General"}. Make it 600-1000 words.` }
          ],
          stream: true,
        }),
      });

      if (!response.ok) {
        const status = response.status;
        if (status === 429) return new Response(JSON.stringify({ error: "Rate limited, try again later" }), { status: 429, headers: corsHeaders });
        if (status === 402) return new Response(JSON.stringify({ error: "Credits exhausted" }), { status: 402, headers: corsHeaders });
        return new Response(JSON.stringify({ error: "AI error" }), { status: 500, headers: corsHeaders });
      }

      return new Response(response.body, { headers: { ...corsHeaders, "Content-Type": "text/event-stream" } });
    }

    if (action === "scan-membership") {
      const { userId } = params;
      const { data: profile } = await supabase.from("profiles").select("*").eq("user_id", userId).single();
      const { count: beatsCount } = await supabase.from("beats").select("*", { count: "exact", head: true }).eq("producer_id", userId);
      const { count: ordersCount } = await supabase.from("orders").select("*", { count: "exact", head: true }).eq("buyer_id", userId);
      const { data: badges } = await supabase.from("user_badges").select("*").eq("user_id", userId);

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: "You are an admin AI for FDOproduction. Analyze user data and recommend a membership tier (novice/pro/elite). Be concise." },
            { role: "user", content: `User: ${profile?.display_name || "Unknown"}\nBeats uploaded: ${beatsCount || 0}\nPurchases: ${ordersCount || 0}\nBadges: ${badges?.map(b => b.badge_name).join(", ") || "none"}\nCurrent tier: ${profile?.membership_tier || "novice"}\nVerified: ${profile?.is_verified}\n\nRecommend a tier and explain why.` }
          ],
        }),
      });

      const data = await response.json();
      return new Response(JSON.stringify({ recommendation: data.choices?.[0]?.message?.content || "Unable to analyze" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "originality-check") {
      const { beatId } = params;
      const { data: beat } = await supabase.from("beats").select("*").eq("id", beatId).single();
      if (!beat) return new Response(JSON.stringify({ error: "Beat not found" }), { status: 404, headers: corsHeaders });

      const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
        method: "POST",
        headers: { Authorization: `Bearer ${LOVABLE_API_KEY}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "google/gemini-3-flash-preview",
          messages: [
            { role: "system", content: "You are an originality checker for a beat marketplace. Analyze beat metadata and flag potential copyright concerns. Provide a risk level (Low/Medium/High) and explanation." },
            { role: "user", content: `Title: ${beat.title}\nGenre: ${beat.genre}\nBPM: ${beat.bpm}\nKey: ${beat.key}\nTags: ${beat.mood_tags?.join(", ")}\nSample-based: ${beat.is_sample_based}\nSample details: ${beat.sample_details || "None"}\nClearance status: ${beat.sample_clearance_status}\nDescription: ${beat.description || "None"}` }
          ],
        }),
      });

      const data = await response.json();
      return new Response(JSON.stringify({ analysis: data.choices?.[0]?.message?.content || "Unable to analyze" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (action === "publish-blog") {
      const { title, content, category, authorId } = params;
      const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const { data, error } = await supabase.from("blog_posts").insert({
        title, content, category: category || "General", slug,
        author_id: authorId, status: "published", published_at: new Date().toISOString(),
      }).select().single();
      if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: corsHeaders });
      return new Response(JSON.stringify({ post: data }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    return new Response(JSON.stringify({ error: "Unknown action" }), { status: 400, headers: corsHeaders });
  } catch (e) {
    console.error("admin-ai error:", e);
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } });
  }
});
