import { useState, useEffect, useCallback } from "react";
import { Heart, MessageCircle, Repeat2, Send, Image, Music, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";

interface PostProfile {
  display_name: string | null;
  avatar_url: string | null;
  username: string | null;
}

interface PostBeat {
  id: string;
  title: string;
  cover_art_url: string | null;
  genre: string | null;
}

interface Post {
  id: string;
  user_id: string;
  content: string | null;
  image_url: string | null;
  beat_id: string | null;
  likes_count: number;
  comments_count: number;
  reposts_count: number;
  created_at: string;
  profile?: PostProfile;
  beat?: PostBeat | null;
  liked?: boolean;
  reposted?: boolean;
}

interface SocialComment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  profile?: PostProfile;
}

const timeAgo = (dateStr: string) => {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d`;
  return new Date(dateStr).toLocaleDateString();
};

const PostCard = ({ post, onUpdate }: { post: Post; onUpdate: () => void }) => {
  const { user } = useAuth();
  const [liked, setLiked] = useState(post.liked || false);
  const [reposted, setReposted] = useState(post.reposted || false);
  const [likesCount, setLikesCount] = useState(post.likes_count);
  const [repostsCount, setRepostsCount] = useState(post.reposts_count);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<SocialComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [commentsCount, setCommentsCount] = useState(post.comments_count);

  const toggleLike = async () => {
    if (!user) { toast.error("Sign in to like posts"); return; }
    if (liked) {
      await supabase.from("post_likes").delete().eq("post_id", post.id).eq("user_id", user.id);
      setLiked(false);
      setLikesCount((c) => Math.max(0, c - 1));
    } else {
      await supabase.from("post_likes").insert({ post_id: post.id, user_id: user.id });
      setLiked(true);
      setLikesCount((c) => c + 1);
    }
  };

  const toggleRepost = async () => {
    if (!user) { toast.error("Sign in to repost"); return; }
    if (reposted) {
      await supabase.from("reposts").delete().eq("post_id", post.id).eq("user_id", user.id);
      setReposted(false);
      setRepostsCount((c) => Math.max(0, c - 1));
    } else {
      await supabase.from("reposts").insert({ post_id: post.id, user_id: user.id });
      setReposted(true);
      setRepostsCount((c) => c + 1);
    }
  };

  const loadComments = async () => {
    const { data } = await supabase
      .from("social_comments")
      .select("*")
      .eq("post_id", post.id)
      .order("created_at", { ascending: true });
    if (data) {
      const enriched = await Promise.all(
        data.map(async (c) => {
          const { data: profile } = await supabase.from("profiles").select("display_name, avatar_url, username").eq("user_id", c.user_id).single();
          return { ...c, profile };
        })
      );
      setComments(enriched);
    }
  };

  const submitComment = async () => {
    if (!user || !newComment.trim()) return;
    const { data } = await supabase
      .from("social_comments")
      .insert({ post_id: post.id, user_id: user.id, content: newComment.trim() })
      .select()
      .single();
    if (data) {
      const { data: profile } = await supabase.from("profiles").select("display_name, avatar_url, username").eq("user_id", user.id).single();
      setComments((prev) => [...prev, { ...data, profile }]);
      setCommentsCount((c) => c + 1);
      setNewComment("");
    }
  };

  useEffect(() => {
    if (showComments) loadComments();
  }, [showComments]);

  return (
    <div className="glass rounded-xl p-5">
      {/* Author header */}
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-xs font-bold text-primary-foreground flex-shrink-0">
          {post.profile?.avatar_url ? (
            <img src={post.profile.avatar_url} alt="" className="w-full h-full rounded-full object-cover" />
          ) : (
            post.profile?.display_name?.charAt(0)?.toUpperCase() || "U"
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-foreground">{post.profile?.display_name || "User"}</p>
          <p className="text-xs text-muted-foreground">{timeAgo(post.created_at)}</p>
        </div>
      </div>

      {/* Content */}
      {post.content && <p className="text-sm text-secondary-foreground mb-3 whitespace-pre-wrap">{post.content}</p>}

      {/* Image */}
      {post.image_url && (
        <div className="rounded-xl overflow-hidden mb-3">
          <img src={post.image_url} alt="Post" className="w-full max-h-96 object-cover" />
        </div>
      )}

      {/* Beat embed */}
      {post.beat && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50 mb-3">
          {post.beat.cover_art_url && (
            <img src={post.beat.cover_art_url} alt={post.beat.title} className="w-12 h-12 rounded-lg object-cover" />
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-foreground truncate">{post.beat.title}</p>
            {post.beat.genre && <Badge className="bg-primary/10 text-primary border-primary/20 text-[10px] mt-0.5">{post.beat.genre}</Badge>}
          </div>
          <Music className="w-5 h-5 text-primary flex-shrink-0" />
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1 pt-2 border-t border-border/50">
        <button onClick={toggleLike} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${liked ? "text-red-400" : "text-muted-foreground hover:text-foreground"}`}>
          <Heart className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
          <span>{likesCount > 0 ? likesCount : ""}</span>
        </button>
        <button onClick={() => setShowComments(!showComments)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm text-muted-foreground hover:text-foreground transition-colors">
          <MessageCircle className="w-4 h-4" />
          <span>{commentsCount > 0 ? commentsCount : ""}</span>
        </button>
        <button onClick={toggleRepost} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm transition-colors ${reposted ? "text-green-400" : "text-muted-foreground hover:text-foreground"}`}>
          <Repeat2 className="w-4 h-4" />
          <span>{repostsCount > 0 ? repostsCount : ""}</span>
        </button>
      </div>

      {/* Comments section */}
      {showComments && (
        <div className="mt-3 pt-3 border-t border-border/50 space-y-3">
          {comments.map((c) => (
            <div key={c.id} className="flex gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-primary/60 to-secondary/60 flex items-center justify-center text-[10px] font-bold text-primary-foreground flex-shrink-0 mt-0.5">
                {c.profile?.display_name?.charAt(0)?.toUpperCase() || "U"}
              </div>
              <div>
                <p className="text-xs"><span className="font-medium text-foreground">{c.profile?.display_name || "User"}</span> <span className="text-muted-foreground">· {timeAgo(c.created_at)}</span></p>
                <p className="text-sm text-secondary-foreground">{c.content}</p>
              </div>
            </div>
          ))}
          {user && (
            <div className="flex gap-2">
              <Input placeholder="Write a comment..." value={newComment} onChange={(e) => setNewComment(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submitComment()} className="bg-muted border-border text-sm h-8" />
              <Button onClick={submitComment} size="icon" className="h-8 w-8 bg-gradient-to-r from-primary to-secondary hover:opacity-90"><Send className="w-3 h-3" /></Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const CreatePostForm = ({ onPostCreated }: { onPostCreated: () => void }) => {
  const { user } = useAuth();
  const [content, setContent] = useState("");
  const [posting, setPosting] = useState(false);
  const [beats, setBeats] = useState<PostBeat[]>([]);
  const [selectedBeat, setSelectedBeat] = useState<PostBeat | null>(null);
  const [showBeatPicker, setShowBeatPicker] = useState(false);

  useEffect(() => {
    if (!user || !showBeatPicker) return;
    supabase.from("beats").select("id, title, cover_art_url, genre").eq("producer_id", user.id).eq("status", "active").then(({ data }) => {
      if (data) setBeats(data);
    });
  }, [user, showBeatPicker]);

  const handlePost = async () => {
    if (!user || (!content.trim() && !selectedBeat)) return;
    setPosting(true);
    const { error } = await supabase.from("posts").insert({
      user_id: user.id,
      content: content.trim() || null,
      beat_id: selectedBeat?.id || null,
    });
    setPosting(false);
    if (error) {
      toast.error("Failed to create post");
    } else {
      setContent("");
      setSelectedBeat(null);
      onPostCreated();
    }
  };

  if (!user) return null;

  return (
    <div className="glass rounded-xl p-5 mb-6">
      <Textarea
        placeholder="What's on your mind? Share your latest creation..."
        value={content}
        onChange={(e) => setContent(e.target.value)}
        className="bg-transparent border-0 resize-none focus-visible:ring-0 p-0 text-sm min-h-[60px]"
      />
      {selectedBeat && (
        <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50 mt-2">
          {selectedBeat.cover_art_url && <img src={selectedBeat.cover_art_url} alt="" className="w-10 h-10 rounded-lg object-cover" />}
          <span className="text-sm text-foreground flex-1">{selectedBeat.title}</span>
          <button onClick={() => setSelectedBeat(null)} className="text-muted-foreground hover:text-foreground"><X className="w-4 h-4" /></button>
        </div>
      )}
      {showBeatPicker && !selectedBeat && (
        <div className="mt-2 p-3 rounded-lg bg-muted/50 space-y-1 max-h-40 overflow-y-auto">
          {beats.length === 0 ? (
            <p className="text-xs text-muted-foreground">No beats uploaded yet</p>
          ) : beats.map((b) => (
            <button key={b.id} onClick={() => { setSelectedBeat(b); setShowBeatPicker(false); }} className="w-full flex items-center gap-2 p-2 rounded-lg hover:bg-muted transition-colors text-left">
              {b.cover_art_url && <img src={b.cover_art_url} alt="" className="w-8 h-8 rounded object-cover" />}
              <span className="text-sm text-foreground">{b.title}</span>
            </button>
          ))}
        </div>
      )}
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border/50">
        <div className="flex gap-1">
          <button onClick={() => setShowBeatPicker(!showBeatPicker)} className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors">
            <Music className="w-4 h-4" />
          </button>
        </div>
        <Button onClick={handlePost} disabled={posting || (!content.trim() && !selectedBeat)} size="sm" className="bg-gradient-to-r from-primary to-secondary hover:opacity-90">
          {posting ? "Posting..." : "Post"}
        </Button>
      </div>
    </div>
  );
};

const Feed = () => {
  const { user } = useAuth();
  const [tab, setTab] = useState("discover");
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPosts = useCallback(async () => {
    setLoading(true);
    let query = supabase.from("posts").select("*").order("created_at", { ascending: false }).limit(50);

    if (tab === "following" && user) {
      // Get followed user IDs
      const { data: follows } = await supabase.from("follows").select("following_id").eq("follower_id", user.id);
      const followedIds = follows?.map((f) => f.following_id) || [];
      if (followedIds.length === 0) {
        setPosts([]);
        setLoading(false);
        return;
      }
      query = supabase.from("posts").select("*").in("user_id", followedIds).order("created_at", { ascending: false }).limit(50);
    }

    const { data } = await query;
    if (data) {
      const enriched = await Promise.all(
        data.map(async (p) => {
          const { data: profile } = await supabase.from("profiles").select("display_name, avatar_url, username").eq("user_id", p.user_id).single();

          let beat: PostBeat | null = null;
          if (p.beat_id) {
            const { data: beatData } = await supabase.from("beats").select("id, title, cover_art_url, genre").eq("id", p.beat_id).single();
            beat = beatData;
          }

          let liked = false;
          let reposted = false;
          if (user) {
            const { data: likeData } = await supabase.from("post_likes").select("id").eq("post_id", p.id).eq("user_id", user.id).maybeSingle();
            liked = !!likeData;
            const { data: repostData } = await supabase.from("reposts").select("id").eq("post_id", p.id).eq("user_id", user.id).maybeSingle();
            reposted = !!repostData;
          }

          return { ...p, profile, beat, liked, reposted } as Post;
        })
      );
      setPosts(enriched);
    }
    setLoading(false);
  }, [tab, user]);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Realtime subscription for new posts
  useEffect(() => {
    const channel = supabase
      .channel("feed-realtime")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "posts" }, () => {
        fetchPosts();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchPosts]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="mb-6">
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground">Feed</h1>
            <p className="text-muted-foreground mt-1">See what the community is up to</p>
          </div>

          <CreatePostForm onPostCreated={fetchPosts} />

          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="bg-muted w-full mb-6">
              {user && <TabsTrigger value="following" className="flex-1">Following</TabsTrigger>}
              <TabsTrigger value="discover" className="flex-1">Discover</TabsTrigger>
            </TabsList>

            <TabsContent value="following">
              {loading ? (
                <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
              ) : posts.length === 0 ? (
                <div className="text-center py-16 glass rounded-xl">
                  <p className="text-muted-foreground">No posts from people you follow yet.</p>
                  <p className="text-sm text-muted-foreground mt-1">Follow some producers to see their updates here!</p>
                </div>
              ) : (
                <div className="space-y-4">{posts.map((p) => <PostCard key={p.id} post={p} onUpdate={fetchPosts} />)}</div>
              )}
            </TabsContent>

            <TabsContent value="discover">
              {loading ? (
                <div className="flex justify-center py-12"><div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" /></div>
              ) : posts.length === 0 ? (
                <div className="text-center py-16 glass rounded-xl">
                  <p className="text-muted-foreground">No posts yet. Be the first to share something!</p>
                </div>
              ) : (
                <div className="space-y-4">{posts.map((p) => <PostCard key={p.id} post={p} onUpdate={fetchPosts} />)}</div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default Feed;
