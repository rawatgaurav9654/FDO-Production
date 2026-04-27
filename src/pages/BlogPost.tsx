import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Calendar, Clock, ArrowLeft, Send } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

interface BlogPostData {
  id: string;
  title: string;
  slug: string;
  content: string | null;
  cover_image: string | null;
  category: string | null;
  published_at: string | null;
  author_id: string;
}

interface Comment {
  id: string;
  content: string;
  created_at: string;
  user_id: string;
  profile?: { display_name: string | null; avatar_url: string | null };
}

// Fallback posts for demo
const FALLBACK_POSTS: Record<string, BlogPostData> = {
  "licensing-101": { id: "f1", title: "Beat Licensing 101: Everything Artists Need to Know", slug: "licensing-101", content: "Understanding beat licensing is crucial for both producers and artists. Here's a comprehensive guide to the different types of licenses available...\n\n## What is Beat Licensing?\n\nBeat licensing is the legal process by which a producer grants permission to an artist to use their instrumental track (beat) in a song. The license defines the terms of use, including distribution limits, revenue sharing, and credit requirements.\n\n## Types of Licenses\n\n### MP3 Lease\nThe most basic and affordable option. You get an MP3 file with limited distribution rights — typically up to 500K streams and 1 music video.\n\n### WAV Lease\nSimilar to MP3 but with higher quality audio files and expanded limits — usually up to 1M streams and 2 music videos.\n\n### Premium Lease\nIncludes stems (individual track layers), radio broadcasting rights, and significantly higher streaming limits up to 5M.\n\n### Unlimited License\nNo caps on streams or videos. Full commercial use without restrictions, but the beat is still available for others to license.\n\n### Exclusive Rights\nThe most expensive option. Once purchased, the beat is removed from the marketplace. You own full rights to the instrumental.\n\n## Key Takeaways\n\n- Always read the license agreement before purchasing\n- Credit requirements vary by license tier\n- Exclusive purchases remove the beat from sale\n- Keep your license PDF as proof of purchase", cover_image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&h=600&fit=crop", category: "Legal Guides", published_at: "2026-03-15", author_id: "" },
  "top-producers-2026": { id: "f2", title: "Top 10 Producers to Watch in 2026", slug: "top-producers-2026", content: "The music production landscape is constantly evolving. Here are the top producers making waves this year...\n\n## 1. ProdByNova\nAtlanta-based trap producer with a knack for dark melodies and hard-hitting 808s. Credits include Drake, Future, and 21 Savage.\n\n## 2. SkyBeats\nR&B specialist from Los Angeles. Known for smooth, soulful productions that have caught the attention of major label A&Rs.\n\n## 3. 808Wizard\nDrill pioneer from Chicago. His signature sound has influenced an entire generation of producers.\n\n## 4. CloudNine\nVersatile pop producer who seamlessly blends electronic elements with organic instrumentation.\n\n## 5. MelodyKing\nThe go-to producer for melodic rap. His beats are the perfect canvas for emotional storytelling.", cover_image: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=1200&h=600&fit=crop", category: "Producer Spotlights", published_at: "2026-03-10", author_id: "" },
  "mixing-tips": { id: "f3", title: "5 Mixing Tips Every Producer Should Know", slug: "mixing-tips", content: "Take your mixes from bedroom quality to industry-ready with these pro techniques.\n\n## 1. Gain Staging\nBefore you touch any plugins, make sure your gain staging is right. Each track should peak around -6dB to give your master bus headroom.\n\n## 2. EQ Before Compression\nCut before you boost. Remove unwanted frequencies first, then shape the tone. This gives your compressor a cleaner signal to work with.\n\n## 3. Reference Tracks\nAlways A/B your mix against professional tracks in a similar genre. This keeps your ears calibrated and prevents mix fatigue decisions.\n\n## 4. Bus Processing\nGroup related instruments (drums, vocals, synths) onto buses. Apply gentle compression and EQ to the group for cohesion.\n\n## 5. Take Breaks\nYour ears fatigue after 30-45 minutes. Step away, reset, and come back with fresh perspective. The best mixing decisions happen with rested ears.", cover_image: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?w=1200&h=600&fit=crop", category: "Tutorials", published_at: "2026-03-05", author_id: "" },
  "music-copyright": { id: "f4", title: "Protect Your Music: Copyright Basics for Producers", slug: "music-copyright", content: "Don't lose your rights. Here's what every producer needs to know about copyright law.\n\n## Automatic Copyright\nAs soon as you create an original work and fix it in a tangible form (recording it), you own the copyright. No registration required.\n\n## Why Register Anyway?\nRegistering with the Copyright Office provides legal advantages: statutory damages, attorney's fees, and a public record of ownership.\n\n## Work for Hire vs. Licensing\nUnderstand the difference. A work-for-hire agreement transfers all rights to the buyer. Licensing lets you retain ownership while granting specific usage rights.\n\n## Sampling and Clearances\nIf you use samples, always clear them. Uncleared samples can lead to lawsuits, takedowns, and lost revenue.", cover_image: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=1200&h=600&fit=crop", category: "Legal Guides", published_at: "2026-02-28", author_id: "" },
};

const RELATED_SLUGS = ["licensing-101", "top-producers-2026", "mixing-tips", "music-copyright"];

const BlogPost = () => {
  const { slug } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState<BlogPostData | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPost = async () => {
      if (!slug) return;
      // Try DB first
      const { data } = await supabase
        .from("blog_posts")
        .select("*")
        .eq("slug", slug)
        .eq("status", "published")
        .single();

      if (data) {
        setPost(data);
        // Fetch comments
        const { data: commentsData } = await supabase
          .from("post_comments")
          .select("*")
          .eq("post_id", data.id)
          .order("created_at", { ascending: true });

        if (commentsData) {
          const enriched = await Promise.all(
            commentsData.map(async (c) => {
              const { data: profile } = await supabase.from("profiles").select("display_name, avatar_url").eq("user_id", c.user_id).single();
              return { ...c, profile };
            })
          );
          setComments(enriched);
        }
      } else {
        setPost(FALLBACK_POSTS[slug] || null);
      }
      setLoading(false);
    };
    fetchPost();
  }, [slug]);

  const submitComment = async () => {
    if (!newComment.trim() || !user || !post || post.id.startsWith("f")) return;
    const { data } = await supabase
      .from("post_comments")
      .insert({ post_id: post.id, user_id: user.id, content: newComment.trim() })
      .select()
      .single();
    if (data) {
      const { data: profile } = await supabase.from("profiles").select("display_name, avatar_url").eq("user_id", user.id).single();
      setComments((prev) => [...prev, { ...data, profile }]);
      setNewComment("");
    }
  };

  if (loading) return <div className="min-h-screen bg-background flex items-center justify-center"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>;
  if (!post) return <div className="min-h-screen bg-background"><Navbar /><div className="pt-24 container mx-auto px-4 text-center"><h1 className="text-2xl font-bold text-foreground">Post not found</h1></div></div>;

  const relatedSlugs = RELATED_SLUGS.filter((s) => s !== slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link to="/blog" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to Blog
          </Link>

          {post.cover_image && (
            <div className="aspect-video rounded-xl overflow-hidden mb-8">
              <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}

          {post.category && <Badge className="bg-primary/10 text-primary border-primary/20 mb-4">{post.category}</Badge>}
          <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-4">{post.title}</h1>
          <div className="flex items-center gap-4 text-sm text-muted-foreground mb-8">
            {post.published_at && <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{new Date(post.published_at).toLocaleDateString()}</span>}
            <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{Math.ceil((post.content?.length || 0) / 1000)} min read</span>
          </div>

          <div className="prose prose-invert max-w-none mb-12">
            {post.content?.split("\n").map((line, i) => {
              if (line.startsWith("## ")) return <h2 key={i} className="font-display text-xl font-bold text-foreground mt-8 mb-3">{line.replace("## ", "")}</h2>;
              if (line.startsWith("### ")) return <h3 key={i} className="font-display text-lg font-semibold text-foreground mt-6 mb-2">{line.replace("### ", "")}</h3>;
              if (line.startsWith("- ")) return <li key={i} className="text-secondary-foreground ml-4">{line.replace("- ", "")}</li>;
              if (line.trim() === "") return <br key={i} />;
              return <p key={i} className="text-secondary-foreground leading-relaxed mb-3">{line}</p>;
            })}
          </div>

          {/* Comments */}
          <div className="border-t border-border pt-8">
            <h2 className="font-display text-xl font-bold text-foreground mb-6">Comments ({comments.length})</h2>
            <div className="space-y-4 mb-6">
              {comments.map((c) => (
                <div key={c.id} className="glass rounded-xl p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-primary-foreground">
                      {c.profile?.display_name?.charAt(0)?.toUpperCase() || "U"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">{c.profile?.display_name || "User"}</p>
                      <p className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <p className="text-sm text-secondary-foreground">{c.content}</p>
                </div>
              ))}
            </div>
            {user ? (
              <div className="flex gap-2">
                <Input placeholder="Write a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submitComment()} className="bg-muted border-border" />
                <Button onClick={submitComment} className="bg-gradient-to-r from-primary to-secondary hover:opacity-90" size="icon"><Send className="w-4 h-4" /></Button>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground"><Link to="/login" className="text-primary hover:underline">Sign in</Link> to leave a comment.</p>
            )}
          </div>

          {/* Related Posts */}
          <div className="border-t border-border pt-8 mt-8">
            <h2 className="font-display text-xl font-bold text-foreground mb-4">Related Posts</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {relatedSlugs.map((s) => {
                const p = FALLBACK_POSTS[s];
                if (!p) return null;
                return (
                  <Link key={s} to={`/blog/${s}`} className="glass rounded-xl overflow-hidden group">
                    <div className="aspect-video overflow-hidden">
                      <img src={p.cover_image!} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                    <div className="p-4">
                      <p className="text-sm font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">{p.title}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default BlogPost;
