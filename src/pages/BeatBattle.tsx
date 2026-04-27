import { useState, useEffect } from "react";
import { Swords, Vote, Trophy, Music, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import WaveformPlayer from "@/components/WaveformPlayer";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";

const DEMO_BATTLE = {
  id: "demo-battle",
  status: "voting",
  producer1: { name: "ProdByNova", beat: "Midnight Eclipse", coverArt: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop", audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3" },
  producer2: { name: "808Wizard", beat: "Neon Drip", coverArt: "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=400&h=400&fit=crop", audioUrl: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3" },
};

const BeatBattle = () => {
  const { user } = useAuth();
  const [votes, setVotes] = useState({ producer1: 34, producer2: 28 });
  const [hasVoted, setHasVoted] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(120);

  const totalVotes = votes.producer1 + votes.producer2;
  const p1Percent = totalVotes > 0 ? Math.round((votes.producer1 / totalVotes) * 100) : 50;
  const p2Percent = 100 - p1Percent;

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(p => Math.max(0, p - 1)), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  // Realtime vote updates
  useEffect(() => {
    const channel = supabase
      .channel("battle-votes-live")
      .on("postgres_changes", {
        event: "INSERT",
        schema: "public",
        table: "battle_votes",
      }, (payload) => {
        const vote = payload.new as any;
        setVotes(prev => ({
          producer1: prev.producer1 + (vote.voted_for === 1 ? 1 : 0),
          producer2: prev.producer2 + (vote.voted_for === 2 ? 1 : 0),
        }));
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const castVote = async (side: 1 | 2) => {
    if (hasVoted) { toast.error("You already voted!"); return; }
    setHasVoted(side);
    setVotes(prev => ({
      producer1: prev.producer1 + (side === 1 ? 1 : 0),
      producer2: prev.producer2 + (side === 2 ? 1 : 0),
    }));
    toast.success(`Vote cast for ${side === 1 ? DEMO_BATTLE.producer1.name : DEMO_BATTLE.producer2.name}!`);
  };

  const formatTime = (s: number) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="pt-24 pb-20">
        <div className="container mx-auto px-4 max-w-5xl">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Swords className="w-8 h-8 text-primary" />
              <h1 className="font-display text-4xl font-bold text-foreground">Beat Battle</h1>
            </div>
            <p className="text-muted-foreground">Two producers. Two beats. You decide the winner.</p>
          </div>

          {/* Timer & Status */}
          <div className="text-center mb-8">
            <Badge className={`text-lg px-4 py-1 ${timeLeft > 0 ? "bg-red-600 text-white border-0 animate-pulse" : "bg-green-600 text-white border-0"}`}>
              {timeLeft > 0 ? `⏱ Voting ends in ${formatTime(timeLeft)}` : "🏆 Voting Complete!"}
            </Badge>
            <div className="flex items-center justify-center gap-2 mt-3 text-sm text-muted-foreground">
              <Users className="w-4 h-4" /> {totalVotes} votes cast
            </div>
          </div>

          {/* Vote Progress Bar */}
          <div className="glass rounded-xl p-4 mb-8">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-primary font-semibold">{DEMO_BATTLE.producer1.name} — {p1Percent}%</span>
              <span className="text-secondary font-semibold">{DEMO_BATTLE.producer2.name} — {p2Percent}%</span>
            </div>
            <div className="h-4 rounded-full overflow-hidden bg-muted flex">
              <div className="bg-gradient-to-r from-primary to-primary/70 transition-all duration-500" style={{ width: `${p1Percent}%` }} />
              <div className="bg-gradient-to-l from-secondary to-secondary/70 transition-all duration-500" style={{ width: `${p2Percent}%` }} />
            </div>
          </div>

          {/* Battle Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Producer 1 */}
            <div className={`glass rounded-xl overflow-hidden transition-all ${hasVoted === 1 ? "ring-2 ring-primary" : ""}`}>
              <div className="relative">
                <img src={DEMO_BATTLE.producer1.coverArt} alt={DEMO_BATTLE.producer1.beat} className="w-full h-48 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <Badge className="bg-primary/90 text-primary-foreground border-0 mb-1">Producer 1</Badge>
                  <h3 className="font-display text-xl font-bold text-foreground">{DEMO_BATTLE.producer1.name}</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-muted-foreground mb-3 flex items-center gap-1">
                  <Music className="w-3 h-3" /> {DEMO_BATTLE.producer1.beat}
                </p>
                <WaveformPlayer audioUrl={DEMO_BATTLE.producer1.audioUrl} title={DEMO_BATTLE.producer1.beat} producer={DEMO_BATTLE.producer1.name} />
                <Button
                  onClick={() => castVote(1)}
                  disabled={hasVoted !== null || timeLeft <= 0}
                  className="w-full mt-4 bg-gradient-to-r from-primary to-primary/70 hover:opacity-90 h-12 text-base"
                >
                  <Vote className="w-4 h-4 mr-2" />
                  {hasVoted === 1 ? "✓ Voted!" : `Vote for ${DEMO_BATTLE.producer1.name}`}
                </Button>
              </div>
            </div>

            {/* VS Divider (mobile) */}
            <div className="md:hidden flex items-center justify-center -my-4">
              <div className="w-16 h-16 rounded-full bg-card border-2 border-primary flex items-center justify-center">
                <span className="font-display text-xl font-bold text-primary">VS</span>
              </div>
            </div>

            {/* Producer 2 */}
            <div className={`glass rounded-xl overflow-hidden transition-all ${hasVoted === 2 ? "ring-2 ring-secondary" : ""}`}>
              <div className="relative">
                <img src={DEMO_BATTLE.producer2.coverArt} alt={DEMO_BATTLE.producer2.beat} className="w-full h-48 object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3">
                  <Badge className="bg-secondary/90 text-white border-0 mb-1">Producer 2</Badge>
                  <h3 className="font-display text-xl font-bold text-foreground">{DEMO_BATTLE.producer2.name}</h3>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm text-muted-foreground mb-3 flex items-center gap-1">
                  <Music className="w-3 h-3" /> {DEMO_BATTLE.producer2.beat}
                </p>
                <WaveformPlayer audioUrl={DEMO_BATTLE.producer2.audioUrl} title={DEMO_BATTLE.producer2.beat} producer={DEMO_BATTLE.producer2.name} />
                <Button
                  onClick={() => castVote(2)}
                  disabled={hasVoted !== null || timeLeft <= 0}
                  className="w-full mt-4 bg-gradient-to-r from-secondary to-secondary/70 hover:opacity-90 h-12 text-base"
                >
                  <Vote className="w-4 h-4 mr-2" />
                  {hasVoted === 2 ? "✓ Voted!" : `Vote for ${DEMO_BATTLE.producer2.name}`}
                </Button>
              </div>
            </div>
          </div>

          {/* Winner announcement */}
          {timeLeft <= 0 && (
            <div className="glass rounded-xl p-8 mt-8 text-center animate-in fade-in-0 slide-in-from-bottom-4">
              <Trophy className="w-12 h-12 text-yellow-400 mx-auto mb-3" />
              <h2 className="font-display text-2xl font-bold text-foreground mb-2">
                🏆 {p1Percent >= p2Percent ? DEMO_BATTLE.producer1.name : DEMO_BATTLE.producer2.name} Wins!
              </h2>
              <p className="text-muted-foreground">
                With {Math.max(votes.producer1, votes.producer2)} votes ({Math.max(p1Percent, p2Percent)}%)
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default BeatBattle;
