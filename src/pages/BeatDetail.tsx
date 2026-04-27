import { useParams, Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback } from "react";
import { ShoppingCart, Heart, Share2, Flag, Check, X as XIcon, MessageSquare, Sparkles, Lock, Coins, Music } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import WaveformPlayer from "@/components/WaveformPlayer";
import BeatCard from "@/components/BeatCard";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const LICENSE_TIERS = [
  { name: "MP3 Lease", price: 29.99, rights: { streams: "500K", videos: "1", radio: false, stems: false, credit: true, exclusive: false } },
  { name: "WAV Lease", price: 49.99, rights: { streams: "1M", videos: "2", radio: false, stems: false, credit: true, exclusive: false } },
  { name: "Premium Lease", price: 99.99, rights: { streams: "5M", videos: "Unlimited", radio: true, stems: true, credit: true, exclusive: false } },
  { name: "Unlimited", price: 199.99, rights: { streams: "Unlimited", videos: "Unlimited", radio: true, stems: true, credit: false, exclusive: false } },
  { name: "Exclusive", price: 499.99, rights: { streams: "Unlimited", videos: "Unlimited", radio: true, stems: true, credit: false, exclusive: true } },
];

const RIGHTS_LABELS: Record<string, string> = {
  streams: "Streaming Limit", videos: "Music Videos", radio: "Radio Broadcasting",
  stems: "Stems Included", credit: "Credit Required", exclusive: "Exclusive Rights",
};

interface Beat {
  id: string;
  title: string;
  description: string | null;
  genre: string | null;
  bpm: number | null;
  key: string | null;
  cover_art_url: string | null;
  audio_url: string | null;
  plays: number | null;
  credit_cost: number;
  producer_id: string;
  is_sample_based: boolean | null;
}

const BeatDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, membership, refreshProfile } = useAuth();
  const [beat, setBeat] = useState<Beat | null>(null);
  const [loading, setLoading] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [unlocking, setUnlocking] = useState(false);
  const [recommendations, setRecommendations] = useState<any[]>([]);

  const loadBeat = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const { data, error } = await supabase
      .from("beats")
      .select("id, title, description, genre, bpm, key, cover_art_url, audio_url, plays, credit_cost, producer_id, is_sample_based")
      .eq("id", id)
      .maybeSingle();
    if (error || !data) {
      toast.error(error?.message || "Beat not found");
      setLoading(false);
      return;
    }
    setBeat(data as Beat);

    if (user) {
      const { data: unlock } = await supabase
        .from("beat_unlocks")
        .select("id")
        .eq("user_id", user.id)
        .eq("beat_id", id)
        .maybeSingle();
      setUnlocked(!!unlock);
    }
    setLoading(false);
  }, [id, user]);

  useEffect(() => { loadBeat(); }, [loadBeat]);

  useEffect(() => {
    if (!id) return;
    supabase.functions.invoke("recommendations", { body: { beat_id: id } }).then(({ data, error }) => {
      if (error || !data?.recommendations) return;
      setRecommendations(
        data.recommendations.map((b: any) => ({
          id: b.id,
          title: b.title,
          producer: "Producer",
          coverArt: b.cover_art_url || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
          bpm: b.bpm || 0,
          musicalKey: b.key || "",
          genre: b.genre || "",
          price: 29.99,
          plays: b.plays || 0,
        }))
      );
    });
  }, [id]);

  const handleUnlock = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (!beat) return;
    setUnlocking(true);
    const { data, error } = await supabase.rpc("spend_credits_to_unlock_beat", { _beat_id: beat.id });
    setUnlocking(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    const result = data as any;
    if (!result?.ok) {
      if (result?.error === "insufficient_credits") {
        toast.error(`You need ${result.cost} credits but have ${result.balance}.`);
        navigate("/membership");
      } else {
        toast.error(result?.error || "Unlock failed");
      }
      return;
    }
    toast.success("Beat unlocked!");
    setUnlocked(true);
    refreshProfile();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!beat) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-20 container mx-auto px-4 text-center">
          <h1 className="font-display text-2xl font-bold mb-2">Beat not found</h1>
          <Link to="/beats" className="text-primary hover:underline">Back to marketplace</Link>
        </div>
        <Footer />
      </div>
    );
  }

  const isFree = beat.credit_cost === 0;
  const canPlay = isFree || unlocked;
  const insufficient = !!user && !isFree && !unlocked && (membership.credit_balance < beat.credit_cost);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="glass rounded-xl overflow-hidden">
                <div className="relative aspect-video">
                  <img
                    src={beat.cover_art_url || "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&h=400&fit=crop"}
                    alt={beat.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                  <div className="absolute top-4 right-4 flex gap-2">
                    {isFree ? (
                      <Badge className="bg-green-500/90 text-white border-0">Free</Badge>
                    ) : (
                      <Badge className="bg-primary/90 text-primary-foreground border-0">
                        <Coins className="w-3 h-3 mr-1" />
                        {beat.credit_cost} credits
                      </Badge>
                    )}
                  </div>
                  <div className="absolute bottom-6 left-6">
                    {beat.genre && <Badge className="bg-primary/90 text-primary-foreground mb-2 border-0">{beat.genre}</Badge>}
                    <h1 className="font-display text-3xl font-bold text-foreground">{beat.title}</h1>
                  </div>
                </div>
                <div className="p-6">
                  {canPlay && beat.audio_url ? (
                    <WaveformPlayer audioUrl={beat.audio_url} title={beat.title} producer="Producer" />
                  ) : (
                    <div className="rounded-lg border border-dashed border-border p-8 text-center">
                      <Lock className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                      <p className="text-sm text-muted-foreground mb-4">
                        This beat requires {beat.credit_cost} credits to unlock and listen.
                      </p>
                      <Button
                        onClick={handleUnlock}
                        disabled={unlocking || insufficient}
                        className="bg-gradient-to-r from-primary to-secondary"
                      >
                        {unlocking
                          ? "Unlocking…"
                          : insufficient
                          ? "Not enough credits"
                          : `Unlock for ${beat.credit_cost} credits`}
                      </Button>
                      {insufficient && (
                        <Button variant="link" onClick={() => navigate("/membership")} className="block mx-auto mt-2">
                          Get more credits
                        </Button>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-3 mt-4 flex-wrap">
                    {beat.bpm && <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground">{beat.bpm} BPM</span>}
                    {beat.key && <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground">{beat.key}</span>}
                    {beat.plays != null && <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground">{beat.plays.toLocaleString()} plays</span>}
                    <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground">
                      {beat.is_sample_based ? "Contains samples" : "Sample-free"}
                    </span>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button variant="ghost" size="sm"><Heart className="w-4 h-4 mr-1" /> Save</Button>
                    <Button variant="ghost" size="sm"><Share2 className="w-4 h-4 mr-1" /> Share</Button>
                    <Button variant="ghost" size="sm"><MessageSquare className="w-4 h-4 mr-1" /> Make Offer</Button>
                    <Button variant="ghost" size="sm"><Flag className="w-4 h-4 mr-1" /> Report</Button>
                  </div>
                </div>
              </div>

              <Tabs defaultValue="description" className="glass rounded-xl p-6">
                <TabsList className="bg-muted">
                  <TabsTrigger value="description">Description</TabsTrigger>
                  <TabsTrigger value="license">License Details</TabsTrigger>
                  <TabsTrigger value="reviews">Reviews</TabsTrigger>
                </TabsList>
                <TabsContent value="description" className="mt-4">
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {beat.description || "No description provided."}
                  </p>
                </TabsContent>
                <TabsContent value="license" className="mt-4">
                  <p className="text-sm text-muted-foreground">
                    All licenses include high-quality audio files and a signed license agreement PDF. See tier comparison on the right for detailed rights breakdown.
                  </p>
                </TabsContent>
                <TabsContent value="reviews" className="mt-4">
                  <p className="text-sm text-muted-foreground">No reviews yet.</p>
                </TabsContent>
              </Tabs>

              {recommendations.length > 0 && (
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground mb-4 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-primary" /> Recommended For You
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {recommendations.slice(0, 4).map((b) => (
                      <Link key={b.id} to={`/beats/${b.id}`}><BeatCard {...b} /></Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {!isFree && (
                <div className="glass rounded-xl p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <Coins className="w-5 h-5 text-primary" />
                    <h3 className="font-display font-semibold">Credit access</h3>
                  </div>
                  {unlocked ? (
                    <div className="flex items-center gap-2 text-sm text-green-500">
                      <Check className="w-4 h-4" /> You've unlocked this beat
                    </div>
                  ) : (
                    <>
                      <div className="text-sm text-muted-foreground mb-3">
                        Cost: <span className="text-foreground font-semibold">{beat.credit_cost} credits</span>
                      </div>
                      <div className="text-xs text-muted-foreground mb-4">
                        Your balance: {membership.credit_balance} credits
                      </div>
                      <Button
                        className="w-full bg-gradient-to-r from-primary to-secondary"
                        onClick={handleUnlock}
                        disabled={unlocking || insufficient || !user}
                      >
                        {!user ? "Log in to unlock" : unlocking ? "Unlocking…" : "Unlock"}
                      </Button>
                      {insufficient && (
                        <Button variant="outline" className="w-full mt-2" onClick={() => navigate("/membership")}>
                          <Music className="w-4 h-4 mr-2" /> Get membership
                        </Button>
                      )}
                    </>
                  )}
                </div>
              )}

              <h2 className="font-display text-xl font-bold text-foreground">Choose License</h2>
              {LICENSE_TIERS.map((tier) => (
                <div key={tier.name} className="glass rounded-xl p-4 hover:border-primary/30 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-display font-semibold text-foreground">{tier.name}</h3>
                    <span className="font-display font-bold text-lg text-foreground">${tier.price}</span>
                  </div>
                  <div className="space-y-1.5 text-sm">
                    {Object.entries(tier.rights).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between text-muted-foreground">
                        <span>{RIGHTS_LABELS[key]}</span>
                        {typeof value === "boolean" ? (value ? <Check className="w-4 h-4 text-green-400" /> : <XIcon className="w-4 h-4 text-muted-foreground/30" />) : <span className="text-foreground">{value}</span>}
                      </div>
                    ))}
                  </div>
                  <Button className="w-full mt-4 bg-gradient-to-r from-primary to-secondary hover:opacity-90" size="sm">
                    <ShoppingCart className="w-4 h-4 mr-2" /> Add to Cart — ${tier.price}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default BeatDetail;
